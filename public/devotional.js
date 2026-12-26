// Devocionais: catálogo publicado, progresso e rascunhos do próprio aparelho, e as telas do devocional.
// O progresso devocional é separado do progresso da leitura bíblica (state.read) e do diário de notas.
const PROGRESS_KEY = 'habito-novo-devocional-v1';
export const JOURNEY_LENGTH = 365;
export const GUIDED_STEPS = [
  {id: 'reading', label: 'Leitura', title: 'Antes de começar, leia com calma.', hint: 'Leia a passagem e observe o que o texto revela sobre Deus. Você pode voltar aos versículos quantas vezes quiser.'},
  {id: 'understanding', label: 'Contexto', title: 'Conheça o contexto da passagem.', hint: 'Entender quem fala, para quem e em que situação ajuda a compreender melhor a mensagem.'},
  {id: 'reflection', label: 'Reflexão', title: 'Reflita sobre a Palavra.', hint: 'O que você acabou de ler revela sobre Deus? O que esse ensinamento pode mudar na forma como você vive?'},
  {id: 'prayer', label: 'Oração', title: 'Converse com Deus.', hint: 'Não sabe como começar? Fale com Deus sobre aquilo que acabou de ler. Você pode agradecer, apresentar suas preocupações, pedir perdão ou simplesmente conversar com ele com sinceridade.'},
  {id: 'journal', label: 'Meu momento', title: 'O que você leva deste momento?', hint: 'Se quiser, registre aquilo que aprendeu, uma oração, uma decisão ou uma pergunta que gostaria de lembrar. Você também pode concluir sem escrever.'},
];

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

// ---------- persistência local (visitante e aparelho) ----------
export function emptyProgress() {
  return {schema: 1, onboarding: 'not_started', mode: 'guided', items: {}, notes: {}};
}
export function readProgress(storage = globalThis.localStorage) {
  try {
    return {...emptyProgress(), ...JSON.parse(storage.getItem(PROGRESS_KEY) || '{}')};
  } catch {
    return emptyProgress();
  }
}
export function writeProgress(progress, storage = globalThis.localStorage) {
  try {
    storage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}

// ---------- regras da jornada (funções puras) ----------
export function completedIds(progress) {
  return Object.keys(progress.items).filter(id => progress.items[id].status === 'completed');
}
export function journeyCount(catalog, progress) {
  const done = new Set(completedIds(progress));
  return {done: catalog.devotionals.filter(d => done.has(d.id)).length, published: catalog.devotionals.length, total: JOURNEY_LENGTH};
}
// Primeiro devocional publicado que ainda não foi concluído. Faltar um dia não pula nem avança nada.
export function nextDevotional(catalog, progress) {
  const done = new Set(completedIds(progress));
  return catalog.devotionals.find(d => !done.has(d.id)) || null;
}
export function cardState(catalog, progress) {
  if (!catalog.devotionals.length) return {kind: 'empty'};
  const next = nextDevotional(catalog, progress);
  if (!next) return {kind: 'all-done', devotional: catalog.devotionals[catalog.devotionals.length - 1]};
  const item = progress.items[next.id];
  if (item?.status === 'in_progress') return {kind: 'continue', devotional: next};
  const started = Object.keys(progress.items).length > 0;
  if (!started && progress.onboarding !== 'completed') return {kind: 'first', devotional: next};
  return {kind: started ? 'next' : 'start', devotional: next};
}
// Conclusão é idempotente: concluir de novo ou reabrir não altera a data original.
export function markCompleted(progress, id, nowIso) {
  const prev = progress.items[id] || {};
  if (prev.status === 'completed') return progress;
  return {...progress, items: {...progress.items, [id]: {...prev, status: 'completed', completedAt: nowIso, lastOpenedAt: nowIso}}};
}
export function openItem(progress, id, nowIso) {
  const prev = progress.items[id];
  if (prev?.status === 'completed') return {...progress, items: {...progress.items, [id]: {...prev, lastOpenedAt: nowIso}}};
  return {...progress, items: {...progress.items, [id]: {status: 'in_progress', step: prev?.step ?? 0, startedAt: prev?.startedAt || nowIso, lastOpenedAt: nowIso}}};
}
export function setStep(progress, id, step) {
  const prev = progress.items[id] || {status: 'in_progress', startedAt: new Date().toISOString()};
  return {...progress, items: {...progress.items, [id]: {...prev, step}}};
}
export function setNote(progress, id, field, text, nowIso) {
  const prev = progress.notes[id] || {reflection: '', prayer: ''};
  return {...progress, notes: {...progress.notes, [id]: {...prev, [field]: text, updatedAt: nowIso}}};
}

// ---------- conteúdo ----------
// Uma falha de rede não pode ficar guardada: a próxima chamada tenta de novo.
let catalogPromise;
export function loadCatalog(fetchImpl = globalThis.fetch) {
  catalogPromise ??= fetchImpl('/devotionals/v1/catalog.json')
    .then(r => (r.ok ? r.json() : null))
    .catch(() => null)
    .then(catalog => {
      if (!catalog) catalogPromise = undefined;
      return catalog;
    });
  return catalogPromise;
}
export function loadDay(id, fetchImpl = globalThis.fetch) {
  return fetchImpl(`/devotionals/v1/days/${id}.json`).then(r => (r.ok ? r.json() : null)).catch(() => null);
}
// Texto bíblico vem do corpus da edição ativa, nunca de paráfrase.
export async function passageVerses(passage, edition, fetchImpl = globalThis.fetch) {
  const r = await fetchImpl(`/bible/v1/${edition}/${passage.book}.json`).catch(() => null);
  if (!r || !r.ok) return null;
  const rows = await r.json();
  const out = [];
  for (let v = passage.verseStart; v <= passage.verseEnd; v++) {
    const row = rows.find(x => x.chapter === passage.chapter && x.verse_start <= v && v <= x.verse_end);
    if (!row) return null;
    out.push({verse: v, text: row.text});
  }
  return out;
}
export function passageLabel(p, bookName) {
  return `${bookName(p.book)} ${p.chapter}:${p.verseStart}${p.verseEnd !== p.verseStart ? '–' + p.verseEnd : ''}`;
}

// ---------- telas ----------
export function exploreBlock({catalog, progress, bookName, edition}) {
  if (!catalog) return '<div class="devo-card"><p class="devo-muted">Os devocionais ainda não estão disponíveis neste momento.</p></div>';
  if (!catalog.devotionals.length) return '<div class="devo-card"><p class="devo-muted">Os primeiros devocionais serão publicados em breve.</p></div>';
  const st = cardState(catalog, progress);
  const count = journeyCount(catalog, progress);
  const labels = {first: 'Começar meu primeiro devocional', start: 'Iniciar devocional', continue: 'Continuar devocional', next: 'Próximo devocional', 'all-done': 'Ler novamente'};
  const d = st.devotional;
  const pill = catalog.preview ? '<span class="devo-pill">Prévia · rascunho</span>' : '';
  const body = st.kind === 'all-done'
    ? '<p class="devo-muted">Você concluiu os devocionais disponíveis. Novos conteúdos serão publicados com calma.</p>'
    : `<h3>${esc(d.title)}</h3><p class="devo-muted">${esc(passageLabel(d.mainPassage[0], bookName))}${d.readingMinutes ? ' · ' + esc(d.readingMinutes) + ' min de leitura' : ''}</p>`;
  const action = st.kind === 'all-done'
    ? `<button class="devo-btn" data-act="devo-open" data-id="${esc(d.id)}">${labels['all-done']}</button>`
    : `<button class="devo-btn" data-act="devo-start" data-id="${esc(d.id)}">${labels[st.kind]}</button>`;
  return `<div class="devo-card">${pill}${body}${action}
    <div class="devo-journey"><div class="devo-row"><strong>Minha jornada</strong><span>${count.done} de ${count.total} concluídos</span></div>
    <div class="devo-bar"><i style="width:${(count.done / count.total) * 100}%"></i></div>
    <p class="devo-muted">${count.published} ${count.published === 1 ? 'devocional disponível' : 'devocionais disponíveis'} até agora. Você pode começar em qualquer dia do ano.</p>
    <button class="devo-btn devo-line" data-act="devo-what">Como fazer um devocional</button></div></div>`;
}

// Tela de entrada: Iniciar, Continuar ou Próximo, conforme o progresso.
export function homeHtml(args) {
  return `<section class="devo-page">${exploreBlock(args)}</section>`;
}

export function introHtml() {
  return `<section class="devo-page">
    <h2>Seu primeiro momento com Deus.</h2>
    <p>Você não precisa conhecer toda a Bíblia, saber fazer uma oração ou ter uma rotina espiritual perfeita. Vamos caminhar juntos, um dia de cada vez.</p>
    <div class="devo-bottom">
    <button class="devo-btn" data-act="devo-onboard" data-choice="new">Nunca fiz um devocional</button>
    <button class="devo-btn devo-line" data-act="devo-onboard" data-choice="experienced">Já tenho esse hábito</button>
    <button class="devo-link" data-act="devo-onboard" data-choice="later">Agora não</button>
    </div>
  </section>`;
}
export function whatHtml() {
  return `<section class="devo-page">
    <h2>O que é um devocional?</h2>
    <p>Um devocional é um momento que você separa para conhecer melhor a Deus através da leitura da Bíblia, da reflexão e da oração.</p>
    <p>Não existe uma quantidade obrigatória de minutos, nem você precisa encontrar as palavras perfeitas.</p>
    <ul class="devo-steps-list"><li><strong>Leia</strong> — conheça a passagem bíblica e procure entender o que ela diz.</li><li><strong>Reflita</strong> — pense no que aprendeu sobre Deus e em como isso se relaciona com sua vida.</li><li><strong>Ore</strong> — converse sinceramente com Deus, usando suas próprias palavras.</li><li><strong>Anote, se desejar</strong> — registre o que aprendeu ou aquilo que gostaria de lembrar.</li></ul>
    <div class="devo-bottom">
    <button class="devo-btn" data-act="devo-onboard" data-choice="new">Começar meu primeiro devocional</button>
    <button class="devo-link" data-act="devo-onboard" data-choice="experienced">Ir para leitura livre</button>
    </div>
  </section>`;
}

function noteField(id, field, value, placeholder) {
  return `<textarea class="devo-note" data-devo-note="${field}" data-id="${esc(id)}" placeholder="${esc(placeholder)}" aria-label="${esc(placeholder)}">${esc(value)}</textarea>`;
}

// Mesmo conteúdo nos dois modos. Só muda a apresentação.
export function readerHtml({day, verses, bookName, progress, mode, step, credit}) {
  const note = progress.notes[day.id] || {};
  const title = esc(day.title);
  const ref = esc(passageLabel(day.mainPassage[0], bookName));
  const verseHtml = verses
    ? verses.map(v => `<p class="devo-verse"><sup>${v.verse}</sup> ${esc(v.text)}</p>`).join('')
    : '<p class="devo-muted">Este trecho não está disponível nesta edição. Escolha outra tradução para ler a passagem.</p>';
  const understand = day.understandText?.length
    ? `<div class="devo-understand"><h4>Entenda o texto</h4>${day.understandText.map(u => `<p><strong>${esc(u.term)}</strong> — ${esc(u.explanation)}</p>`).join('')}</div>`
    : '';
  const paras = arr => arr.map(p => `<p>${esc(p)}</p>`).join('');
  const sections = {
    reading: `<div class="devo-passage">${verseHtml}</div>`,
    understanding: `${paras(day.context)}${understand}`,
    reflection: `${paras(day.reflection)}<h4>Aplicação prática</h4>${paras(day.application)}<h4>Para refletir</h4><ul class="devo-questions">${day.questions.map(q => `<li>${esc(q)}</li>`).join('')}</ul>`,
    prayer: `<p class="devo-muted">Oração sugerida · você pode lê-la, usar como inspiração ou orar com suas palavras.</p><div class="devo-prayer">${paras(day.prayer)}</div>`,
    journal: `<p class="devo-muted">${esc(day.journalPrompt || 'O que esta leitura falou ao seu coração?')}</p>${noteField(day.id, 'reflection', note.reflection, 'Se desejar, escreva aqui…')}<p class="devo-muted">Anotação privada e opcional. Salva neste aparelho.</p>${(day.relatedPassages?.length ? `<h4>Continue estudando</h4><ul class="devo-questions">${day.relatedPassages.map(p => `<li>${esc(passageLabel(p, bookName))}</li>`).join('')}</ul>` : '')}`,
  };
  const dayLabel = `Dia ${String(day.dayNumber).padStart(3, '0')}`;
  const readingLine = day.readingMinutes ? `<p class="devo-card-time"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>${esc(day.readingMinutes)} min de leitura</p>` : '';
  const head = `<div class="devo-start-card"><div class="devo-eyebrow">${dayLabel}</div><h2>${title}</h2><div class="devo-eyebrow">${ref}</div>${readingLine}<p class="devo-card-note">Dedique o tempo que desejar à reflexão e à oração.</p></div>
    <div class="devo-mode"><button data-act="devo-mode" data-mode="guided" class="${mode === 'guided' ? 'on' : ''}">Guiado</button><button data-act="devo-mode" data-mode="free" class="${mode === 'free' ? 'on' : ''}">Leitura</button></div>`;
  const foot = `<p class="devo-muted devo-credit">${credit}</p>`;
  if (mode === 'free') {
    const all = GUIDED_STEPS.map(s => `<section class="devo-section"><h3>${esc(s.label)}</h3>${sections[s.id]}</section>`).join('');
    return `<article class="devo-reader">${head}${all}${foot}<div class="devo-actions"><button class="devo-btn" data-act="devo-complete" data-id="${esc(day.id)}">Concluir devocional</button></div></article>`;
  }
  const s = GUIDED_STEPS[step];
  const dots = GUIDED_STEPS.map((g, i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('');
  const last = step === GUIDED_STEPS.length - 1;
  const nav = `<div class="devo-actions">${step > 0 ? `<button class="devo-line" data-act="devo-step" data-id="${esc(day.id)}" data-step="${step - 1}">Voltar</button>` : ''}${last
    ? `<button class="devo-btn" data-act="devo-complete" data-id="${esc(day.id)}">Concluir devocional</button>`
    : `<button class="devo-btn" data-act="devo-step" data-id="${esc(day.id)}" data-step="${step + 1}">Continuar</button>`}</div>`;
  return `<article class="devo-reader guided">${head}<div class="devo-steps" aria-label="Etapa ${step + 1} de ${GUIDED_STEPS.length}: ${esc(s.label)}">${dots}</div>
    <p class="devo-muted">Etapa ${step + 1} de ${GUIDED_STEPS.length} · ${esc(s.label)}</p>
    <h2 class="devo-step-title">${esc(s.title)}</h2><p class="devo-muted">${esc(s.hint)}</p>
    <section class="devo-section">${sections[s.id]}</section>${foot}${nav}</article>`;
}

export function doneHtml(day) {
  return `<section class="devo-page">
    <h2>Você concluiu seu devocional.</h2>
    <p>Que a Palavra que você leu hoje acompanhe sua caminhada.</p>
    <p class="devo-muted">${esc(day.title)}</p>
    <div class="devo-bottom">
    <button class="devo-btn" data-nav="explore">Voltar para Explorar</button>
    <button class="devo-link" data-act="devo-open" data-id="${esc(day.id)}">Ler novamente</button>
    </div>
  </section>`;
}

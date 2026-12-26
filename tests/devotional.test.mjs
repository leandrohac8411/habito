import test from 'node:test';
import assert from 'node:assert/strict';
import {
  readProgress, writeProgress, emptyProgress, markCompleted, openItem, setStep, setNote,
  nextDevotional, cardState, journeyCount, readerHtml, exploreBlock, JOURNEY_LENGTH,
} from '../public/devotional.js';
import {validateDevotional} from '../scripts/build-devocionais.mjs';

const memStorage = () => {
  const m = new Map();
  return {getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v))};
};
const cat = {devotionals: [
  {id: 'hn-001', dayNumber: 1, title: 'Um', mainPassage: [{book: 'MAT', chapter: 11, verseStart: 28, verseEnd: 30}], estimatedDurationRangeMinutes: [8, 15]},
  {id: 'hn-002', dayNumber: 2, title: 'Dois', mainPassage: [{book: 'PSA', chapter: 139, verseStart: 1, verseEnd: 12}], estimatedDurationRangeMinutes: [8, 15]},
]};
const NOW = '2026-12-26T10:00:00.000Z';

test('progresso vazio e persistência tolerante a dados inválidos', () => {
  const s = memStorage();
  assert.deepEqual(readProgress(s), emptyProgress());
  s.setItem('habito-novo-devocional-v1', '{não é json');
  assert.deepEqual(readProgress(s), emptyProgress());
  assert.equal(writeProgress({schema: 1, items: {}}, s), true);
  assert.equal(readProgress(s).schema, 1);
});

test('próximo devocional pula concluídos e não depende de ordem de abertura', () => {
  let p = emptyProgress();
  assert.equal(nextDevotional(cat, p).id, 'hn-001');
  p = markCompleted(p, 'hn-002', NOW);
  assert.equal(nextDevotional(cat, p).id, 'hn-001');
  p = markCompleted(p, 'hn-001', NOW);
  assert.equal(nextDevotional(cat, p), null);
});

test('conclusão é idempotente e preserva a data original', () => {
  let p = markCompleted(emptyProgress(), 'hn-001', NOW);
  const again = markCompleted(p, 'hn-001', '2026-12-27T10:00:00.000Z');
  assert.equal(again.items['hn-001'].completedAt, NOW);
  assert.equal(again, p);
});

test('reabrir um devocional concluído não o desfaz', () => {
  let p = markCompleted(emptyProgress(), 'hn-001', NOW);
  p = openItem(p, 'hn-001', '2026-12-27T10:00:00.000Z');
  assert.equal(p.items['hn-001'].status, 'completed');
  assert.equal(p.items['hn-001'].completedAt, NOW);
});

test('passo e anotações ficam por devocional', () => {
  let p = openItem(emptyProgress(), 'hn-001', NOW);
  p = setStep(p, 'hn-001', 3);
  p = setNote(p, 'hn-001', 'reflection', 'Quero confiar mais.', NOW);
  assert.equal(p.items['hn-001'].step, 3);
  assert.equal(p.notes['hn-001'].reflection, 'Quero confiar mais.');
  assert.equal(p.notes['hn-001'].prayer, '');
});

test('estado do cartão da Explorar', () => {
  assert.equal(cardState(cat, emptyProgress()).kind, 'first');
  assert.equal(cardState({devotionals: []}, emptyProgress()).kind, 'empty');
  let p = {...emptyProgress(), onboarding: 'completed'};
  p = openItem(p, 'hn-001', NOW);
  assert.equal(cardState(cat, p).kind, 'continue');
  p = markCompleted(p, 'hn-001', NOW);
  assert.equal(cardState(cat, p).kind, 'next');
});

test('contagem mostra o total da jornada e os publicados', () => {
  const p = markCompleted(emptyProgress(), 'hn-001', NOW);
  assert.deepEqual(journeyCount(cat, p), {done: 1, published: 2, total: JOURNEY_LENGTH});
});

test('catálogo vazio não quebra a Explorar', () => {
  const html = exploreBlock({catalog: {devotionals: []}, progress: emptyProgress(), bookName: x => x, edition: 'BL'});
  assert.match(html, /publicados em breve/);
  assert.match(exploreBlock({catalog: null, progress: emptyProgress(), bookName: x => x}), /não estão disponíveis/);
});

test('leitor guiado e livre mostram o mesmo conteúdo e escapam HTML', () => {
  const day = {
    id: 'hn-001', title: 'Venha <b>como</b> você está', mainPassage: [{book: 'MAT', chapter: 11, verseStart: 28, verseEnd: 30}],
    estimatedDurationRangeMinutes: [8, 15], context: ['Contexto.'], understandText: [{term: 'Jugo', explanation: 'Canga.'}],
    reflection: ['Reflexão.'], application: ['Aplicação.'], questions: ['Pergunta?'], prayer: ['Oração.'],
    relatedPassages: [], journalPrompt: 'O que você leva?',
  };
  const verses = [{verse: 28, text: 'Vinde a mim'}];
  const guided = readerHtml({day, verses, bookName: x => 'Mateus', progress: emptyProgress(), mode: 'guided', step: 0, credit: ''});
  assert.match(guided, /Venha &lt;b&gt;como&lt;\/b&gt;/);
  assert.match(guided, /Etapa 1 de 5/);
  assert.doesNotMatch(guided, /Entenda o texto/);
  const free = readerHtml({day, verses, bookName: x => 'Mateus', progress: emptyProgress(), mode: 'free', step: 0, credit: ''});
  assert.match(free, /Entenda o texto/);
  assert.match(free, /Concluir devocional/);
  assert.match(free, /Vinde a mim/);
});

test('falha ao carregar o catálogo não fica guardada', async () => {
  const {loadCatalog} = await import('../public/devotional.js?falha');
  let calls = 0;
  const fetchImpl = async () => {
    calls++;
    if (calls === 1) throw new Error('offline');
    return {ok: true, json: async () => ({devotionals: [{id: 'hn-001'}]})};
  };
  assert.equal(await loadCatalog(fetchImpl), null);
  assert.deepEqual((await loadCatalog(fetchImpl)).devotionals[0].id, 'hn-001');
  assert.equal(calls, 2);
});

test('validação aceita o conteúdo bem formado e recusa referências inexistentes', () => {
  const d = {
    id: 'hn-001', dayNumber: 1, title: 'T', summary: 'S', image: null,
    mainPassage: [{book: 'MAT', chapter: 11, verseStart: 28, verseEnd: 30}],
    context: ['c'], reflection: ['r'], application: ['a'], questions: ['q'], prayer: ['p'],
    estimatedDurationRangeMinutes: [8, 15],
  };
  const ok = (b, c, v) => b === 'MAT' && c === 11 && v >= 28 && v <= 30;
  assert.deepEqual(validateDevotional(d, ok, () => true), []);
  const bad = validateDevotional({...d, mainPassage: [{book: 'MAT', chapter: 11, verseStart: 28, verseEnd: 31}]}, ok, () => true);
  assert.ok(bad.some(e => /inexistente/.test(e)));
  assert.ok(validateDevotional({...d, image: '/assets/nao-existe.jpg'}, ok, () => false).some(e => /imagem/.test(e)));
  assert.ok(validateDevotional({...d, id: 'hn-002'}, ok, () => true).some(e => /não corresponde/.test(e)));
});

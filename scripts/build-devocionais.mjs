// Gera o catálogo público de devocionais a partir dos rascunhos editoriais.
// Uso:
//   node scripts/build-devocionais.mjs                  -> só itens aprovados/publicados
//   node scripts/build-devocionais.mjs --include-drafts -> inclui rascunhos (apenas prévia local)
// Saída: public/devotionals/v1/ (gerada; fica fora do git e fora do deploy até haver conteúdo aprovado).
import {readFileSync, statSync} from 'node:fs';
import {readFile, readdir, writeFile, rm, mkdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const draftsDir = path.join(root, 'editorial', 'devotionals', 'drafts');
const outDir = path.join(root, 'public', 'devotionals', 'v1');
const blDir = path.join(root, 'public', 'bible', 'v1', 'BL');

const PUBLISHED = ['approved', 'published'];
const PREVIEW = ['draft', 'editorial_review', 'theological_review'];
const LIST_FIELDS = ['context', 'reflection', 'application', 'questions', 'prayer'];

// Confere um devocional. Recebe o verificador do corpus e de arquivos, para ser testável.
export function validateDevotional(d, hasVerse, fileExists) {
  const errors = [];
  const id = d.id;
  if (!/^hn-\d{3}$/.test(String(id))) errors.push(`id inválido: ${id}`);
  if (!Number.isInteger(d.dayNumber) || d.dayNumber < 1 || d.dayNumber > 365) errors.push(`${id}: dayNumber inválido`);
  else if (String(id).slice(3) !== String(d.dayNumber).padStart(3, '0')) errors.push(`${id}: id não corresponde ao dayNumber ${d.dayNumber}`);
  if (typeof d.title !== 'string' || !d.title.trim()) errors.push(`${id}: título ausente`);
  if (typeof d.summary !== 'string' || !d.summary.trim()) errors.push(`${id}: resumo ausente`);
  for (const f of LIST_FIELDS) {
    if (!Array.isArray(d[f]) || d[f].length === 0 || d[f].some(p => typeof p !== 'string' || !p.trim())) errors.push(`${id}: campo ${f} ausente ou vazio`);
  }
  if (!Array.isArray(d.mainPassage) || d.mainPassage.length === 0) errors.push(`${id}: mainPassage ausente`);
  const range = d.estimatedDurationRangeMinutes;
  if (!Array.isArray(range) || range.length !== 2 || range[0] > range[1]) errors.push(`${id}: estimatedDurationRangeMinutes inválido`);
  if (d.image && !fileExists(d.image)) errors.push(`${id}: imagem não encontrada em public${d.image}`);
  if (d.understandText !== undefined && (!Array.isArray(d.understandText) || d.understandText.some(u => !u.term || !u.explanation))) errors.push(`${id}: understandText inválido`);
  for (const p of [...(d.mainPassage || []), ...(d.relatedPassages || [])]) {
    for (let v = p.verseStart; v <= p.verseEnd; v++) {
      if (!hasVerse(p.book, p.chapter, v)) errors.push(`${id}: versículo inexistente no BL ${p.book} ${p.chapter}:${v}`);
    }
  }
  return errors;
}

function bibleChecker() {
  const cache = {};
  return (book, chapter, verse) => {
    if (!cache[book]) {
      try { cache[book] = JSON.parse(readFileSync(path.join(blDir, book + '.json'), 'utf8')); } catch { cache[book] = []; }
    }
    return cache[book].some(r => r.chapter === chapter && r.verse_start <= verse && verse <= r.verse_end);
  };
}

const fileExists = img => {
  try { return statSync(path.join(root, 'public', img)).isFile(); } catch { return false; }
};

async function main() {
  const includeDrafts = process.argv.includes('--include-drafts');
  const hasVerse = bibleChecker();
  const files = (await readdir(draftsDir)).filter(f => f.endsWith('.json'));
  const all = [];
  for (const f of files) {
    const doc = JSON.parse(await readFile(path.join(draftsDir, f), 'utf8'));
    for (const d of doc.devotionals || []) all.push(d);
  }
  const errors = [];
  const ids = new Set();
  const days = new Set();
  for (const d of all) {
    if (ids.has(d.id)) errors.push(`id duplicado: ${d.id}`);
    if (days.has(d.dayNumber)) errors.push(`dayNumber duplicado: ${d.dayNumber}`);
    ids.add(d.id);
    days.add(d.dayNumber);
    errors.push(...validateDevotional(d, hasVerse, fileExists));
  }
  if (errors.length) {
    console.error('Validação falhou:\n- ' + errors.join('\n- '));
    process.exitCode = 1;
    return;
  }
  const allowed = new Set([...PUBLISHED, ...(includeDrafts ? PREVIEW : [])]);
  const selected = all.filter(d => allowed.has(d.editorialStatus)).sort((a, b) => a.dayNumber - b.dayNumber);

  await rm(outDir, {recursive: true, force: true});
  await mkdir(path.join(outDir, 'days'), {recursive: true});
  const catalog = {
    version: 1,
    preview: selected.some(d => PREVIEW.includes(d.editorialStatus)),
    journeyLength: 365,
    devotionals: selected.map(d => ({
      id: d.id,
      dayNumber: d.dayNumber,
      title: d.title,
      summary: d.summary,
      image: d.image || null,
      mainPassage: d.mainPassage,
      estimatedDurationRangeMinutes: d.estimatedDurationRangeMinutes,
      contentVersion: d.contentVersion,
      editorialStatus: d.editorialStatus,
    })),
  };
  await writeFile(path.join(outDir, 'catalog.json'), JSON.stringify(catalog, null, 2) + '\n');
  for (const d of selected) {
    const {authorialWordCount, ...publicDay} = d;
    await writeFile(path.join(outDir, 'days', d.id + '.json'), JSON.stringify(publicDay, null, 2) + '\n');
  }
  console.log(`Catálogo gerado: ${selected.length} devocional(is)${catalog.preview ? ' (prévia com rascunhos)' : ''}.`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  await main();
}

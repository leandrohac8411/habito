// Gera a imagem de compartilhamento (canvas 4:5, pronta para o feed).
// 6 modelos de composição × 3 fontes × 6 cores. Os modelos não usam barra lateral nem caixas com rótulo em maiúsculas.
const W = 1080, H = 1350;
const SANS = '-apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';
const MONO = 'ui-monospace, Consolas, "Courier New", monospace';
const LEAD = 1.45;

export const TEMPLATE_NAMES = ['Estúdio', 'Margem', 'Caderno', 'Centro', 'Faixa', 'Nota'];
export const FONT_OPTIONS = [
  { key: 'serif', label: 'Serif' },
  { key: 'italic', label: 'Itálico' },
  { key: 'sans', label: 'Sans' },
];
export const PALETTES = [
  { name: 'Branco', bg: '#ffffff', ink: '#161b20', muted: '#7d828a', accent: '#22415c', rule: '#e4e6ea' },
  { name: 'Papel', bg: '#f7f2e8', ink: '#2d2a26', muted: '#7a7266', accent: '#82623d', rule: '#e2d8c6' },
  { name: 'Sálvia', bg: '#e3ecd9', ink: '#1f2d1b', muted: '#63765a', accent: '#3f6236', rule: '#c4d2b7' },
  { name: 'Areia', bg: '#f1e4cf', ink: '#3a2c1b', muted: '#85704f', accent: '#9a5f2a', rule: '#d9c6a4' },
  { name: 'Noite', bg: '#161b20', ink: '#f5f5f3', muted: '#9aa0a8', accent: '#d5e5fc', rule: '#2e343b' },
  { name: 'Azul', bg: '#22415c', ink: '#f5f1e8', muted: '#b9c8d8', accent: '#f0c27a', rule: '#3a5874' },
  { name: 'Terracota', bg: '#f3d9c8', ink: '#3b1d12', muted: '#8a5a46', accent: '#b4472a', rule: '#e8c2ac' },
  { name: 'Vinho', bg: '#4a1f2b', ink: '#f7ece8', muted: '#c9a3ab', accent: '#e8b4a0', rule: '#5c2d39' },
  { name: 'Mostarda', bg: '#f2c94c', ink: '#2b2410', muted: '#6e5a1c', accent: '#7a3b10', rule: '#e3b93a' },
  { name: 'Rosa', bg: '#f6dfe2', ink: '#3d1a22', muted: '#8f6470', accent: '#b23a5b', rule: '#ecc9d0' },
  { name: 'Oliva', bg: '#2f3a24', ink: '#eef0e4', muted: '#b4bfa0', accent: '#d9c27a', rule: '#3d4a2f' },
  { name: 'Grafite', bg: '#2a2d31', ink: '#ececea', muted: '#8f949b', accent: '#f2a65a', rule: '#3a3e44' },
];

let fontsReady;
const ensureFonts = () => fontsReady ??= Promise.all([
  document.fonts.load('400 40px Literata'),
  document.fonts.load('italic 400 40px Literata'),
]).catch(() => {});

// Logo do app (public/assets/logo.png), carregada uma vez.
let logoPromise;
const loadLogo = () => logoPromise ??= new Promise(resolve => {
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = () => resolve(null);
  img.src = '/assets/logo.png';
});

// Desenha a logo com altura h; align 'center' centraliza em x, 'right' alinha a borda direita em x.
function drawLogo(ctx, logo, x, y, h = 96, align = 'left') {
  if (!logo) return;
  const w = h * logo.width / logo.height;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  ctx.drawImage(logo, left, y, w, h);
}

// Letra inicial: maior e em negrito, na cor de destaque.
const dropFont = (fk, size) => `700 ${Math.round(size * 1.7)}px ${fk === 'sans' ? SANS : 'Literata, Georgia, "Times New Roman", serif'}`;
const bodyFont = (fk, size) => fk === 'sans'
  ? `400 ${size}px ${SANS}`
  : `${fk === 'italic' ? 'italic ' : ''}400 ${size}px Literata, Georgia, "Times New Roman", serif`;

function tokensFor(verses) {
  const out = [];
  for (const v of verses) {
    const num = String(v.verse_start) + (v.verse_end !== v.verse_start ? '–' + v.verse_end : '');
    out.push({ t: num, num: true });
    if (v.text) for (const w of v.text.split(/\s+/).filter(Boolean)) out.push({ t: w });
  }
  return out;
}

// Separa a primeira letra da primeira palavra para ela ser desenhada maior.
function dropCapTokens(tokens) {
  const i = tokens.findIndex(t => !t.num);
  if (i < 0) return tokens;
  const w = tokens[i].t;
  // palavra de uma letra só (E, A, O): a palavra inteira já é a letra inicial
  if (w.length < 2) return [...tokens.slice(0, i), { ...tokens[i], drop: true }, ...tokens.slice(i + 1)];
  return [...tokens.slice(0, i), { t: w[0], drop: true }, { t: w.slice(1), glue: true }, ...tokens.slice(i + 1)];
}

// Quebra o texto em linhas medidas com a fonte escolhida.
function layout(ctx, tokens, size, maxW, fk) {
  const numSize = Math.round(size * 0.42);
  ctx.font = bodyFont(fk, size);
  const space = ctx.measureText(' ').width;
  const lines = [];
  let line = [], x = 0, prev = null;
  for (const tk of tokens) {
    ctx.font = tk.num ? `700 ${numSize}px ${SANS}` : tk.drop ? dropFont(fk, size) : bodyFont(fk, size);
    const w = ctx.measureText(tk.t).width;
    // Espaço normal entre palavras; um pouco menor entre o número do versículo e a palavra seguinte; zero quando colado (glue).
    const gap = tk.glue || !prev ? 0 : (tk.num || !prev.num ? space : space * 0.35);
    if (line.length && x + gap + w > maxW) { lines.push(line); line = []; x = 0; }
    x += line.length ? gap : 0;
    line.push({ ...tk, x, w, numSize });
    x += w;
    prev = tk;
  }
  if (line.length) lines.push(line);
  return { lines, size, fk, h: lines.length * size * LEAD };
}

// Maior corpo que cabe na área (maxW × maxH).
function fit(ctx, tokens, maxW, maxH, fk) {
  let laid = null;
  for (let size = 80; size >= 36; size -= 2) {
    laid = layout(ctx, tokens, size, maxW, fk);
    if (laid.h <= maxH) break;
  }
  return laid;
}

function drawText(ctx, laid, { x, y, w, align = 'left', ink, accent }) {
  const lh = laid.size * LEAD;
  laid.lines.forEach((ln, i) => {
    const base = y + i * lh + laid.size * 0.84;
    const lw = ln.length ? ln[ln.length - 1].x + ln[ln.length - 1].w : 0;
    const ox = align === 'center' ? (w - lw) / 2 : align === 'right' ? w - lw : 0;
    for (const tk of ln) {
      if (tk.num) {
        ctx.font = `700 ${tk.numSize}px ${SANS}`;
        ctx.fillStyle = accent;
        ctx.fillText(tk.t, x + ox + tk.x, base - laid.size * 0.44);
      } else if (tk.drop) {
        ctx.font = dropFont(laid.fk, laid.size);
        ctx.fillStyle = accent;
        ctx.fillText(tk.t, x + ox + tk.x, base);
      } else {
        ctx.font = bodyFont(laid.fk, laid.size);
        ctx.fillStyle = ink;
        ctx.fillText(tk.t, x + ox + tk.x, base);
      }
    }
  });
}

function label(ctx, text, x, y, o) {
  const { size, color, align = 'left', spacing = 2, weight = 600, family = MONO } = o;
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.letterSpacing = `${spacing}px`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(text, x, y);
  ctx.letterSpacing = '0px';
  ctx.textAlign = 'left';
}

// Crédito da licença (CC BY): sempre presente, em tamanho discreto.
const credit = (ctx, d, x, y, align = 'left') =>
  label(ctx, `${d.edition.title} · ${d.edition.license}`, x, y, { size: 19, color: d.pal.muted, align, spacing: 0, weight: 400, family: SANS });

const rr = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};

// 0 · Estúdio: ponto de marca, número do versículo à direita, rodapé com filete.
function estudio(ctx, d) {
  const { pal } = d;
  drawLogo(ctx, d.logo, 96, 96, 96);
  label(ctx, 'Nº ' + d.verses[0].verse_start, W - 96, 126, { size: 30, color: pal.muted, align: 'right', spacing: 2, weight: 500 });

  const laid = fit(ctx, d.tokens, 888, 700, d.fk);
  drawText(ctx, laid, { x: 96, y: 260 + (740 - laid.h) / 2, w: 888, ink: pal.ink, accent: pal.accent });

  ctx.fillStyle = pal.rule; ctx.fillRect(96, 1110, 888, 2);
  label(ctx, d.reference.toUpperCase(), 96, 1174, { size: 34, color: pal.ink, weight: 700, spacing: 3 });
  label(ctx, d.edition.code, W - 96, 1174, { size: 26, color: pal.muted, align: 'right', spacing: 2 });
  credit(ctx, d, 96, 1230);
}

// 1 · Margem: coluna estreita com a referência na vertical e um fio separando o texto.
function margem(ctx, d) {
  const { pal } = d;
  ctx.fillStyle = pal.rule; ctx.fillRect(300, 150, 2, 1050);
  drawLogo(ctx, d.logo, 96, 96, 60);
  label(ctx, String(d.verses[0].verse_start), 96, 214,{ size: 46, color: pal.accent, weight: 700, spacing: 0, family: SANS });
  ctx.save();
  ctx.translate(236, 1200);
  ctx.rotate(-Math.PI / 2);
  label(ctx, d.reference.toUpperCase(), 0, 0, { size: 26, color: pal.muted, spacing: 4 });
  ctx.restore();

  const laid = fit(ctx, dropCapTokens(d.tokens), 624, 860, d.fk);
  // a letra inicial sobe acima da primeira linha; o bloco desce um pouco para não encostar no topo
  drawText(ctx, laid, { x: 360, y: 150 + (1050 - laid.h) / 2 + laid.size * 0.45, w: 624, ink: pal.ink, accent: pal.accent });
  credit(ctx, d, 360, 1250);
}

// 2 · Caderno: texto assentado em pautas de caderno, com margem vermelha-tinta e cabeçalho de página.
function caderno(ctx, d) {
  const { pal } = d;
  const top = 250;
  const laid = fit(ctx, d.tokens, 760, 800, d.fk);
  const lh = laid.size * LEAD;
  const base = laid.size * 0.84;

  // pautas: cada linha de texto repousa sobre uma pauta
  ctx.fillStyle = pal.rule;
  for (let y = top + base + laid.size * 0.16; y < 1110; y += lh) ctx.fillRect(200, Math.round(y), W - 296, 2);
  // margem
  ctx.globalAlpha = 0.55; ctx.fillStyle = pal.accent; ctx.fillRect(164, 150, 2, 1000); ctx.globalAlpha = 1;

  label(ctx, d.edition.code, 200, 178, { size: 22, color: pal.muted, spacing: 2 });
  drawLogo(ctx, d.logo, W - 96, 116, 64, 'right');

  drawText(ctx, laid, { x: 200, y: top, w: 760, ink: pal.ink, accent: pal.accent });

  label(ctx, d.reference.toUpperCase(), 200, 1186, { size: 30, color: pal.accent, weight: 700, spacing: 3 });
  credit(ctx, d, 200, 1236);
}

// 3 · Centro: tudo centralizado, com um traço acima e a referência embaixo.
function centro(ctx, d) {
  const { pal } = d;
  drawLogo(ctx, d.logo, W / 2, 96, 96, 'center');
  ctx.fillStyle = pal.accent; ctx.fillRect(W / 2 - 30, 200, 60, 4);
  const laid = fit(ctx, d.tokens, 800, 760, d.fk);
  drawText(ctx, laid, { x: (W - 800) / 2, y: 260 + (760 - laid.h) / 2, w: 800, align: 'center', ink: pal.ink, accent: pal.accent });
  label(ctx, d.reference.toUpperCase(), W / 2, 1170, { size: 32, color: pal.accent, align: 'center', weight: 700, spacing: 4 });
  credit(ctx, d, W / 2, 1230, 'center');
}

// 4 · Faixa: uma faixa na cor de destaque com a referência; o texto fica no fundo.
function faixa(ctx, d) {
  const { pal } = d;
  ctx.fillStyle = pal.accent; ctx.fillRect(0, 0, W, 300);
  label(ctx, d.reference.toUpperCase(), 96, 176, { size: 44, color: pal.bg, weight: 700, spacing: 3 });
  label(ctx, d.edition.code, W - 96, 176, { size: 26, color: pal.bg, align: 'right', spacing: 2 });
  const laid = fit(ctx, d.tokens, 888, 660, d.fk);
  drawText(ctx, laid, { x: 96, y: 380 + (660 - laid.h) / 2, w: 888, ink: pal.ink, accent: pal.accent });
  ctx.fillStyle = pal.rule; ctx.fillRect(96, 1140, 888, 2);
  // logo no canto inferior direito, numa placa branca (a logo tem fundo branco)
  if (d.logo) {
    const h = 64, w = h * d.logo.width / d.logo.height;
    ctx.fillStyle = '#ffffff'; rr(ctx, W - 96 - w - 10, 1162 - 10, w + 20, h + 20, 14); ctx.fill();
    drawLogo(ctx, d.logo, W - 96 - w, 1162, h);
  }
  credit(ctx, d, 96, 1196);
}

// 5 · Nota: cartão claro sobre uma página tingida, com aspas grandes.
function nota(ctx, d) {
  const { pal } = d;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.14)'; ctx.shadowBlur = 44; ctx.shadowOffsetY = 14;
  ctx.fillStyle = pal.bg;
  rr(ctx, 72, 72, W - 144, H - 144, 36);
  ctx.fill();
  ctx.restore();

  drawLogo(ctx, d.logo, W - 150, 150, 96, 'right');
  ctx.globalAlpha = 0.9;
  label(ctx, '“', 132, 470, { size: 230, color: pal.accent, weight: 400, spacing: 0, family: 'Literata, Georgia, serif' });
  ctx.globalAlpha = 1;

  const laid = fit(ctx, d.tokens, 780, 600, d.fk);
  drawText(ctx, laid, { x: 150, y: 500 + (600 - laid.h) / 2, w: 780, ink: pal.ink, accent: pal.accent });
  label(ctx, d.reference.toUpperCase(), 150, 1190, { size: 30, color: pal.accent, weight: 700, spacing: 3 });
  label(ctx, d.edition.code, W - 150, 1190, { size: 24, color: pal.muted, align: 'right', spacing: 2 });
  credit(ctx, d, 150, 1236);
}

const TEMPLATES = [estudio, margem, caderno, centro, faixa, nota];

export async function renderShareCard({ verses, reference, edition, scale = 1, template = 0, font = 'serif', color = 0 }) {
  const [, logo] = await Promise.all([ensureFonts(), loadLogo()]);
  const canvas = document.createElement('canvas');
  canvas.width = W * scale;
  canvas.height = H * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';

  const pal = PALETTES[color] ?? PALETTES[0];
  const tpl = TEMPLATES[template] ?? TEMPLATES[0];
  const fk = FONT_OPTIONS.some(f => f.key === font) ? font : 'serif';
  ctx.fillStyle = template === 5 ? pal.rule : pal.bg;
  ctx.fillRect(0, 0, W, H);

  tpl(ctx, { verses, reference, edition, pal, fk, logo, tokens: tokensFor(verses) });
  return canvas;
}

export const toBlob = canvas => new Promise(resolve => canvas.toBlob(resolve, 'image/png'));

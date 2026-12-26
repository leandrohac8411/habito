// Gera a imagem de compartilhamento (canvas): versículos numerados, referência, edição e logo.
const W = 1080, H = 1350;
const BG = '#fbfaf7', INK = '#1c1f24', ACCENT = '#f0603a', MUTED = '#8a8f97', RULE = '#e4e1da', NAVY = '#0e2238';
const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = '-apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';

let logoPromise;
const loadLogo = () => logoPromise ??= new Promise(resolve => {
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = () => resolve(null);
  img.src = '/assets/logo.png';
});

function tokensFor(verses) {
  const out = [];
  for (const v of verses) {
    const num = String(v.verse_start) + (v.verse_end !== v.verse_start ? '–' + v.verse_end : '');
    out.push({ t: num, num: true });
    if (v.text) for (const w of v.text.split(/\s+/).filter(Boolean)) out.push({ t: w });
  }
  return out;
}

function layout(ctx, tokens, size, maxW) {
  const numSize = Math.round(size * 0.4);
  ctx.font = `${size}px ${SERIF}`;
  const space = ctx.measureText(' ').width;
  const lines = [];
  let line = [], x = 0, prev = null;
  for (const tk of tokens) {
    ctx.font = tk.num ? `700 ${numSize}px ${SANS}` : `${size}px ${SERIF}`;
    const w = ctx.measureText(tk.t).width;
    // Espaço normal entre palavras; um pouco menor entre o número e a palavra que o segue.
    const gap = !prev ? 0 : (tk.num || !prev.num ? space : space * 0.35);
    if (line.length && x + gap + w > maxW) { lines.push(line); line = []; x = 0; }
    const g = line.length ? (tk.num || !prev?.num ? space : space * 0.35) : 0;
    x += g;
    line.push({ ...tk, x, w, numSize });
    x += w;
    prev = tk;
  }
  if (line.length) lines.push(line);
  return { lines, size };
}

function drawLines(ctx, { lines, size }, top, left) {
  const lh = size * 1.42;
  lines.forEach((ln, i) => {
    const base = top + i * lh + size * 0.82;
    for (const tk of ln) {
      if (tk.num) {
        ctx.font = `700 ${tk.numSize}px ${SANS}`;
        ctx.fillStyle = ACCENT;
        ctx.fillText(tk.t, left + tk.x, base - size * 0.42);
      } else {
        ctx.font = `${size}px ${SERIF}`;
        ctx.fillStyle = INK;
        ctx.fillText(tk.t, left + tk.x, base);
      }
    }
  });
  return lines.length * lh;
}

export async function renderShareCard({ verses, reference, edition, scale = 1 }) {
  const canvas = document.createElement('canvas');
  canvas.width = W * scale;
  canvas.height = H * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, W, H);

  const logo = await loadLogo();
  if (logo) {
    const h = 96, w = h * logo.width / logo.height;
    ctx.drawImage(logo, 96, 96, w, h);
  }

  // Texto centralizado na área útil, reduzindo o corpo até caber.
  const tokens = tokensFor(verses);
  const maxW = W - 192, maxH = 620;
  let laid = null;
  for (let size = 84; size >= 40; size -= 2) {
    laid = layout(ctx, tokens, size, maxW);
    if (laid.lines.length * size * 1.42 <= maxH) break;
  }
  const textH = laid.lines.length * laid.size * 1.42;
  drawLines(ctx, laid, 600 - textH / 2, 96);

  // Rodapé: referência, edição e crédito de licença (exigido pela CC BY).
  ctx.fillStyle = RULE;
  ctx.fillRect(96, 1110, W - 192, 2);
  ctx.textAlign = 'left';
  ctx.fillStyle = NAVY;
  ctx.font = `700 40px ${SANS}`;
  ctx.letterSpacing = '4px';
  ctx.fillText(reference.toUpperCase(), 96, 1196);
  ctx.letterSpacing = '0px';
  ctx.textAlign = 'right';
  ctx.font = `600 26px ${SANS}`;
  ctx.fillText(edition.code, W - 96, 1196);
  // Atribuição pequena e discreta no rodapé (exigida pela licença CC BY).
  ctx.textAlign = 'left';
  ctx.fillStyle = MUTED;
  ctx.font = `400 19px ${SANS}`;
  ctx.fillText(`${edition.title} · ${edition.license}`, 96, 1282);
  return canvas;
}

export const toBlob = canvas => new Promise(resolve => canvas.toBlob(resolve, 'image/png'));

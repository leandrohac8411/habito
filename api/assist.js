// Função da Vercel: gera uma reflexão ou o contexto de um trecho com o Groq.
// A chave fica na variável de ambiente GROQ_API_KEY (Vercel > Settings > Environment Variables).
// GROQ_MODEL é opcional; se não existir, usa o modelo padrão abaixo.

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
// Padrão: o Llama 3.3 70B não está liberado para esta conta; o gpt-oss-120b está.
const DEFAULT_MODEL = 'openai/gpt-oss-120b';
const MAX_TEXT = 3000;
const MAX_REF = 120;

export const MODES = {
  reflection: 'Escreva uma reflexão curta, em até 3 parágrafos e 180 palavras, sobre o trecho. Comece pelo que o texto revela sobre Deus e só depois aplique à vida de quem lê. Sem listas, sem títulos, sem emojis e sem frases de efeito.',
  context: 'Explique o contexto do trecho em 2 ou 3 parágrafos: quem escreve, para quem, o que vem antes e depois. Depois dê de 3 a 5 palavras-chave no formato "Palavra: significado". Não invente fatos; se algo for incerto, diga que é incerto.',
};

export function buildMessages(mode, reference, text) {
  return [
    { role: 'system', content: 'Você é um assistente de estudo bíblico. Responda em português do Brasil, de forma clara, respeitosa e sem jargão.' },
    { role: 'user', content: `${MODES[mode]}\n\nReferência: ${reference}\nTexto: "${text}"` },
  ];
}

// Valida a entrada. Devolve uma mensagem de erro ou null.
export function validate(body) {
  if (!body || typeof body !== 'object') return 'Pedido inválido.';
  if (!Object.hasOwn(MODES, body.mode)) return 'Modo inválido.';
  if (typeof body.reference !== 'string' || !body.reference.trim() || body.reference.length > MAX_REF) return 'Referência inválida.';
  if (typeof body.text !== 'string' || !body.text.trim() || body.text.length > MAX_TEXT) return 'Trecho inválido ou longo demais.';
  return null;
}

// Monta o corpo da chamada. Modelos gpt-oss raciocinam antes de responder: pedimos raciocínio baixo e mais tokens.
export function buildRequest(model, mode, reference, text) {
  const body = { model, temperature: 0.6, max_tokens: 2000, messages: buildMessages(mode, reference, text) };
  if (model.startsWith('openai/gpt-oss')) body.reasoning_effort = 'low';
  return body;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });

  const error = validate(req.body);
  if (error) return res.status(400).json({ error });

  const key = process.env.GROQ_API_KEY;
  if (!key) return res.status(500).json({ error: 'Assistente não configurado.' });

  let upstream;
  try {
    upstream = await fetch(GROQ_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(buildRequest(process.env.GROQ_MODEL || DEFAULT_MODEL, req.body.mode, req.body.reference.trim(), req.body.text.trim())),
    });
  } catch {
    return res.status(502).json({ error: 'Não consegui falar com a IA. Tente de novo.' });
  }
  if (!upstream.ok) return res.status(502).json({ error: 'A IA não respondeu. Tente de novo.' });

  const data = await upstream.json().catch(() => null);
  // O app mostra texto puro: tira marcadores de Markdown que o modelo costuma usar.
  const text = data?.choices?.[0]?.message?.content?.trim().replace(/\*\*(.+?)\*\*/g, '$1').replace(/^#+\s*/gm, '');
  if (!text) return res.status(502).json({ error: 'A IA devolveu uma resposta vazia.' });

  return res.status(200).json({ text });
}

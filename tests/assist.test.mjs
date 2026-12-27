import { test } from 'node:test';
import assert from 'node:assert/strict';
import handler, { validate, buildMessages } from '../api/assist.js';

function mockRes() {
  return {
    statusCode: 200,
    body: null,
    status(c) { this.statusCode = c; return this; },
    json(b) { this.body = b; return this; },
  };
}

const good = { mode: 'reflection', reference: 'Gênesis 1:1', text: 'No princípio criou Deus os céus e a terra.' };

test('valida um pedido correto', () => {
  assert.equal(validate(good), null);
});

test('rejeita modo desconhecido, texto vazio e texto longo', () => {
  assert.ok(validate({ ...good, mode: 'hack' }));
  assert.ok(validate({ ...good, text: '   ' }));
  assert.ok(validate({ ...good, text: 'a'.repeat(3001) }));
  assert.ok(validate({ ...good, reference: '' }));
  assert.ok(validate(null));
});

test('mensagens levam o modo, a referência e o texto', () => {
  const msgs = buildMessages('context', 'Salmos 23:1', 'O Senhor é o meu pastor.');
  assert.equal(msgs[0].role, 'system');
  assert.match(msgs[1].content, /explicacao/);
  assert.match(msgs[1].content, /Referência: Salmos 23:1/);
  assert.match(msgs[1].content, /O Senhor é o meu pastor\./);
});

test('só aceita POST', async () => {
  const res = mockRes();
  await handler({ method: 'GET' }, res);
  assert.equal(res.statusCode, 405);
});

test('pedido inválido volta 400 sem chamar a IA', async () => {
  const res = mockRes();
  await handler({ method: 'POST', body: { mode: 'x' } }, res);
  assert.equal(res.statusCode, 400);
});

test('sem GROQ_API_KEY volta 500 e não expõe a chave', async () => {
  const saved = process.env.GROQ_API_KEY;
  delete process.env.GROQ_API_KEY;
  try {
    const res = mockRes();
    await handler({ method: 'POST', body: good }, res);
    assert.equal(res.statusCode, 500);
    assert.doesNotMatch(JSON.stringify(res.body), /gsk_/);
  } finally {
    if (saved !== undefined) process.env.GROQ_API_KEY = saved;
  }
});

import { parseAssist } from '../api/assist.js';

test('lê JSON de reflexão, mesmo dentro de cerca de código', () => {
  const out = parseAssist('```json\n{"titulo":"Deus cria","paragrafos":["Um.","Dois."]}\n```', 'reflection');
  assert.equal(out.data.titulo, 'Deus cria');
  assert.equal(out.data.paragrafos.length, 2);
});

test('lê JSON de estudo completo (contexto) com personagens', () => {
  const out = parseAssist('{\"titulo\":\"T\",\"explicacao\":[\"p\"],\"personagens\":[{\"nome\":\"Davi\",\"descricao\":\"rei\"}]}', 'context');
  assert.equal(out.data.explicacao[0], 'p');
  assert.equal(out.data.personagens[0].nome, 'Davi');
});

test('sem JSON válido, cai no texto sem marcadores', () => {
  const out = parseAssist('**Contexto**\n\nTexto simples.', 'context');
  assert.equal(out.data, undefined);
  assert.equal(out.text, 'Contexto\n\nTexto simples.');
});

test('JSON com formato errado cai no texto', () => {
  const out = parseAssist('{"outra":"coisa"}', 'reflection');
  assert.ok(out.text);
});

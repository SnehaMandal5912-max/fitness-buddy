import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Checks the request we send to IBM and how we read its stream, using a stubbed network.
process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'fb-ai-'));
process.env.IBM_CLOUD_API_KEY = 'test-key';
process.env.WATSONX_PROJECT_ID = 'test-project';
process.env.GRANITE_MODEL_ID = 'ibm/granite-4-h-small';
const { stream, complete } = await import('./services/granite.js');

test('watsonx.ai request and stream parsing', async () => {
  const calls: { url: string; init: any }[] = [];
  const sse = 'id: 1\nevent: message\ndata: {"choices":[{"delta":{"content":"Hel"}}]}\n\ndata: {"choices":[{"delta":{"content":"lo"}}]}\n\n';
  globalThis.fetch = (async (url: any, init: any) => {
    calls.push({ url: String(url), init });
    if (String(url).includes('iam.cloud.ibm.com')) return Response.json({ access_token: 'tok', expires_in: 3600 });
    if (String(url).includes('chat_stream')) {
      const bytes = new TextEncoder().encode(sse);
      return new Response(new ReadableStream({ start(c) { c.enqueue(bytes.slice(0, 40)); c.enqueue(bytes.slice(40)); c.close(); } }));
    }
    return Response.json({ choices: [{ message: { content: 'Hi there' } }] });
  }) as typeof fetch;

  const pieces: string[] = [];
  assert.equal(await stream([{ role: 'user', content: 'hi' }], (t) => pieces.push(t)), 'Hello');
  assert.deepEqual(pieces, ['Hel', 'lo']);
  assert.equal(await complete([{ role: 'user', content: 'hi' }]), 'Hi there');
  const chat = calls[1];
  assert.match(chat.url, /\/ml\/v1\/text\/chat_stream\?version=/);
  assert.equal(chat.init.headers.Authorization, 'Bearer tok');
  const body = JSON.parse(chat.init.body);
  assert.equal(body.model_id, 'ibm/granite-4-h-small');
  assert.equal(body.project_id, 'test-project');
  assert.equal(calls.filter((c) => c.url.includes('iam.')).length, 1, 'token is cached');
});

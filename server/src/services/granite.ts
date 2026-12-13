/** IBM watsonx.ai client. The API key stays on the server and is exchanged for a short-lived IAM token. */
import { config } from '../config.js';

export interface Msg { role: 'system' | 'user' | 'assistant'; content: string }
const API_VERSION = '2024-05-31';
let token = { value: '', expires: 0 };

export class AIError extends Error {}

export async function iamToken(): Promise<string> {
  if (token.value && Date.now() < token.expires) return token.value;
  const res = await fetch('https://iam.cloud.ibm.com/identity/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: new URLSearchParams({ grant_type: 'urn:ibm:params:oauth:grant-type:apikey', apikey: config.ibm.apiKey }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new AIError('IBM Cloud rejected the API key. Check IBM_CLOUD_API_KEY.');
  const data: any = await res.json();
  token = { value: data.access_token, expires: Date.now() + (data.expires_in - 120) * 1000 };
  return token.value;
}

async function call(path: string, messages: Msg[], maxTokens: number) {
  const res = await fetch(`${config.ibm.url}/ml/v1/text/${path}?version=${API_VERSION}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${await iamToken()}`, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ model_id: config.ibm.modelId, project_id: config.ibm.projectId, messages, max_tokens: maxTokens, temperature: 0.6 }),
    signal: AbortSignal.timeout(60000),
  });
  if (!res.ok) {
    console.error(`[watsonx] ${res.status}: ${(await res.text()).slice(0, 500)}`);
    const hint: Record<number, string> = {
      401: 'Authentication failed.', 403: 'Access denied: check the project has watsonx.ai Runtime associated.',
      404: `Model or project not found. Run "npm run check:ibm" and check GRANITE_MODEL_ID.`,
      429: 'IBM rate limit or Lite quota reached. Please try again shortly.',
    };
    throw new AIError(hint[res.status] ?? `IBM watsonx.ai request failed (${res.status}).`);
  }
  return res;
}

export async function complete(messages: Msg[], maxTokens = 900): Promise<string> {
  const data: any = await (await call('chat', messages, maxTokens)).json();
  const text = data.choices?.[0]?.message?.content;
  if (!text) throw new AIError('IBM Granite returned an empty response.');
  return text;
}

export async function stream(messages: Msg[], onText: (t: string) => void, maxTokens = 900): Promise<string> {
  const res = await call('chat_stream', messages, maxTokens);
  const decoder = new TextDecoder();
  let buffer = '';
  let full = '';
  for await (const chunk of res.body as any) {
    buffer += decoder.decode(chunk, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop()!;
    for (const line of lines) {
      if (!line.startsWith('data:')) continue;
      try {
        const piece = JSON.parse(line.slice(5).trim()).choices?.[0]?.delta?.content;
        if (piece) { full += piece; onText(piece); }
      } catch { /* keep-alive or non-JSON line */ }
    }
  }
  if (!full) throw new AIError('IBM Granite returned an empty response.');
  return full;
}

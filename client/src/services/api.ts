const KEY = 'fb-token';
export const token = {
  get: () => localStorage.getItem(KEY),
  set: (t: string | null) => (t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY)),
};

let onExpired = () => {};
export const setOnExpired = (fn: () => void) => { onExpired = fn; };

async function request(method: string, url: string, body?: unknown): Promise<Response> {
  let res: Response;
  try {
    res = await fetch('/api' + url, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token.get() ? { Authorization: `Bearer ${token.get()}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error('Cannot reach the server. Is it running?');
  }
  if (!res.ok) {
    if (res.status === 401 && token.get() && !url.startsWith('/auth/')) onExpired();
    const data = await res.json().catch(() => null);
    throw new Error(data?.error ?? 'Cannot reach the server. Is it running?');
  }
  return res;
}

export const api = {
  get: <T>(url: string) => request('GET', url).then((r) => r.json() as Promise<T>),
  post: <T>(url: string, body?: unknown) => request('POST', url, body ?? {}).then((r) => r.json() as Promise<T>),
  put: <T>(url: string, body: unknown) => request('PUT', url, body).then((r) => r.json() as Promise<T>),
  patch: <T>(url: string, body: unknown) => request('PATCH', url, body).then((r) => r.json() as Promise<T>),
  del: <T>(url: string) => request('DELETE', url).then((r) => r.json() as Promise<T>),
  /** Reads the newline-delimited JSON stream from the coach. */
  async chat(message: string, onDelta: (t: string) => void) {
    const res = await request('POST', '/chat', { message });
    const reader = res.body!.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop()!;
      for (const line of lines.filter(Boolean)) {
        const event = JSON.parse(line);
        if (event.type === 'delta') onDelta(event.text);
        if (event.type === 'error') throw new Error(event.error);
        if (event.type === 'done') return event.message;
      }
    }
    throw new Error('The reply was interrupted. Please try again.');
  },
};

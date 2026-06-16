// Cliente HTTP compartilhado por toda a SPA.
// Mantém a autenticação por sessão/cookie do Spring Security (JSESSIONID) —
// nenhum token é usado, só `credentials: 'include'` em toda requisição.

async function toError(res) {
  const text = await res.text();
  let message = text;
  try {
    const json = JSON.parse(text);
    message = json.erro || text;
  } catch {
    // corpo não é JSON (ex: respostas de texto puro do GlobalExceptionHandler)
  }
  const err = new Error(message || `Erro ${res.status}`);
  err.status = res.status;
  return err;
}

async function request(path, options = {}) {
  const isFormData = options.body instanceof FormData;
  const res = await fetch(path, {
    credentials: 'include',
    ...options,
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      Accept: 'application/json',
      ...options.headers,
    },
  });
  if (!res.ok) throw await toError(res);
  if (res.status === 204) return null;
  const contentType = res.headers.get('content-type') || '';
  return contentType.includes('application/json') ? res.json() : res.text();
}

export const api = {
  get: (path) => request(path),
  post: (path, body) =>
    request(path, { method: 'POST', body: body instanceof FormData ? body : JSON.stringify(body) }),
  put: (path, body) => request(path, { method: 'PUT', body: JSON.stringify(body) }),
  patch: (path, body) =>
    request(path, { method: 'PATCH', body: body !== undefined ? JSON.stringify(body) : undefined }),
  del: (path) => request(path, { method: 'DELETE' }),
};

// Form-login do Spring Security espera x-www-form-urlencoded, não JSON, e
// responde com um redirect (302) que o fetch segue automaticamente. O destino
// final (res.url) diz se autenticou e para qual painel ir.
async function formLogin(loginPath, username, password) {
  const res = await fetch(loginPath, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ username, password }),
    credentials: 'include',
  });
  return new URL(res.url).pathname;
}

export async function login(username, password) {
  const path = await formLogin('/login', username, password);
  if (path.startsWith('/painel')) return { success: true, redirectTo: '/painel' };
  if (path.startsWith('/cliente/painel')) return { success: true, redirectTo: '/cliente/painel' };
  return { success: false };
}

export async function suporteLogin(username, password) {
  const path = await formLogin('/suporte/login', username, password);
  return { success: path.startsWith('/suporte/painel') };
}

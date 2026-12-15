const configuredBaseURL = import.meta.env.VITE_API_BASE_URL?.trim();
const baseURL = (configuredBaseURL || (import.meta.env.DEV ? 'http://localhost:59207/api' : '')).replace(/\/$/, '');
const sessionKey = 'fraudguard.auth';

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

export function readSession() {
  try {
    const raw = sessionStorage.getItem(sessionKey) || localStorage.getItem(sessionKey);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveSession(session, rememberMe = false) {
  clearSession();
  const storage = rememberMe ? localStorage : sessionStorage;
  storage.setItem(sessionKey, JSON.stringify({ ...session, rememberMe }));
}

export function clearSession() {
  try {
    sessionStorage.removeItem(sessionKey);
    localStorage.removeItem(sessionKey);
  } catch {
    // Storage may be unavailable in a restricted browser context.
  }
}

async function readResponse(response) {
  if (response.status === 204) return null;
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) return null;
  return response.json();
}

function errorMessage(data, status) {
  if (typeof data?.message === 'string') return data.message;
  if (Array.isArray(data?.errors)) return data.errors.join(' ');
  if (data?.errors && typeof data.errors === 'object') {
    return Object.values(data.errors).flat().join(' ');
  }
  return status === 0
    ? 'Cannot reach the FraudGuard API. Check that the backend is running.'
    : `The API request failed (${status}).`;
}

let refreshPromise;
async function refreshSession() {
  const current = readSession();
  if (!current?.refreshToken) return null;
  if (!refreshPromise) {
    refreshPromise = fetch(`${baseURL}/authentication/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: current.refreshToken }),
    }).then(async response => {
      const data = await readResponse(response);
      if (!response.ok) throw new ApiError(errorMessage(data, response.status), response.status, data);
      saveSession(data, current.rememberMe);
      return data;
    }).catch(() => {
      clearSession();
      window.dispatchEvent(new Event('fraudguard:session-expired'));
      return null;
    }).finally(() => { refreshPromise = null; });
  }
  return refreshPromise;
}

export async function apiRequest(path, options = {}) {
  if (!baseURL) {
    throw new ApiError('VITE_API_BASE_URL is not configured for this production build.', 0, null);
  }
  const { auth = true, retryUnauthorized = true, ...fetchOptions } = options;
  const headers = new Headers(fetchOptions.headers || {});
  if (fetchOptions.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  if (auth) {
    const session = readSession();
    if (session?.accessToken) headers.set('Authorization', `Bearer ${session.accessToken}`);
  }

  let response;
  try {
    response = await fetch(`${baseURL}${path}`, { ...fetchOptions, headers });
  } catch {
    throw new ApiError(errorMessage(null, 0), 0, null);
  }

  if (response.status === 401 && auth && retryUnauthorized && !path.startsWith('/authentication/')) {
    const refreshed = await refreshSession();
    if (refreshed?.accessToken) {
      headers.set('Authorization', `Bearer ${refreshed.accessToken}`);
      response = await fetch(`${baseURL}${path}`, { ...fetchOptions, headers });
    }
  }

  const data = await readResponse(response);
  if (!response.ok) {
    if (response.status === 401 && auth) {
      clearSession();
      window.dispatchEvent(new Event('fraudguard:session-expired'));
    }
    throw new ApiError(errorMessage(data, response.status), response.status, data);
  }
  window.dispatchEvent(new Event('fraudguard:api-data-received'));
  return data;
}

export { baseURL };

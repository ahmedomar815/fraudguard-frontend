import { apiRequest, clearSession, readSession, saveSession } from './apiClient.js';

export async function login(email, password, rememberMe) {
  const session = await apiRequest('/authentication/login', {
    method: 'POST',
    auth: false,
    retryUnauthorized: false,
    body: JSON.stringify({ email, password, rememberMe }),
  });
  saveSession(session, rememberMe);
  return session;
}

export function getCurrentIdentity() {
  return apiRequest('/authentication/me');
}

export async function logout() {
  const session = readSession();
  try {
    if (session?.refreshToken) {
      await apiRequest('/authentication/logout', {
        method: 'POST',
        body: JSON.stringify({ refreshToken: session.refreshToken }),
        retryUnauthorized: false,
      });
    }
  } finally {
    clearSession();
  }
}

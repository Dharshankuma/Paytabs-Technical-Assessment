import { processorApi } from './api';
import { tokenStorage } from './tokenStorage';

function decodeJwtPayload(token) {
  try {
    const parts = String(token).split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    return JSON.parse(atob(padded));
  } catch {
    return null;
  }
}

export function isTokenExpired(token) {
  if (!token) return true;
  const payload = decodeJwtPayload(token);
  if (!payload) return true;
  if (typeof payload.exp !== 'number') return false;
  return Date.now() >= payload.exp * 1000;
}

export async function loginRequest({ username, password }) {
  const response = await processorApi.post('/api/auth/login', {
    username,
    password,
  });
  return response.data;
}

export function persistAuthSession(loginResponse) {
  const { accessToken, username, role, customerId } = loginResponse;
  const user = {
    username,
    role,
    customerId: customerId || null,
  };
  tokenStorage.setToken(accessToken);
  tokenStorage.setUser(user);
  return { token: accessToken, user };
}

export function clearAuthSession() {
  tokenStorage.clear();
}

export function getStoredSession() {
  const token = tokenStorage.getToken();
  const user = tokenStorage.getUser();
  if (!token || !user || !user.role || isTokenExpired(token)) {
    tokenStorage.clear();
    return { token: null, user: null };
  }
  return { token, user };
}

import { AUTH_STORAGE_KEYS } from '../utils/constants';

export const tokenStorage = {
  getToken() {
    try {
      return localStorage.getItem(AUTH_STORAGE_KEYS.TOKEN);
    } catch {
      return null;
    }
  },

  setToken(token) {
    try {
      if (token) {
        localStorage.setItem(AUTH_STORAGE_KEYS.TOKEN, token);
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEYS.TOKEN);
      }
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  },

  getUser() {
    try {
      const raw = localStorage.getItem(AUTH_STORAGE_KEYS.USER);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  setUser(user) {
    try {
      if (user) {
        localStorage.setItem(AUTH_STORAGE_KEYS.USER, JSON.stringify(user));
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEYS.USER);
      }
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  },

  clear() {
    try {
      localStorage.removeItem(AUTH_STORAGE_KEYS.TOKEN);
      localStorage.removeItem(AUTH_STORAGE_KEYS.USER);
    } catch {
      // Ignore storage errors
    }
  },
};

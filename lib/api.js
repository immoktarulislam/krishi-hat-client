import { API_URL } from './constants';

const TOKEN_KEY = 'krishi_token';

export const getToken = () => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
};
export const setToken = (t) => {
  if (typeof window === 'undefined') return;
  if (t) localStorage.setItem(TOKEN_KEY, t);
  else localStorage.removeItem(TOKEN_KEY);
};
export const clearToken = () => setToken(null);

export const refreshToken = async () => {
  const res = await fetch(`${API_URL}/api/auth/token`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
  });
  if (!res.ok) {
    clearToken();
    throw new Error('Not authenticated');
  }
  const data = await res.json();
  setToken(data.token);
  return data.user;
};

export const apiFetch = async (path, { method = 'GET', body, auth = true, retry = true } = {}) => {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth) {
    let token = getToken();
    if (!token) {
      try {
        await refreshToken();
        token = getToken();
      } catch {
        /* ignore */
      }
    }
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    credentials: 'include',
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  });

  if (res.status === 401 && auth && retry) {
    try {
      await refreshToken();
      return apiFetch(path, { method, body, auth, retry: false });
    } catch {
      clearToken();
    }
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok) {
    const err = new Error(data?.message || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
};

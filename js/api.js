// Small helpers for talking to the API and remembering who is logged in.

const Auth = {
  get token() { return localStorage.getItem('gw_token'); },
  get user() {
    try { return JSON.parse(localStorage.getItem('gw_user')); } catch { return null; }
  },
  save(token, user) {
    localStorage.setItem('gw_token', token);
    localStorage.setItem('gw_user', JSON.stringify(user));
  },
  logout() {
    localStorage.removeItem('gw_token');
    localStorage.removeItem('gw_user');
    location.href = 'index.html';
  },
  isLoggedIn() { return !!this.token; },
  isAdmin() { return this.user?.role === 'admin'; },
};

// api('/reports', { method: 'POST', body: {...} }) -> parsed JSON, or throws Error(message)
async function api(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (Auth.token) headers.Authorization = `Bearer ${Auth.token}`;

  // Render's free plan sleeps when idle; warn the user if the first call is slow.
  const slowTimer = setTimeout(() => toast('Waking up the server... this can take up to a minute the first time.', 'info', 8000), 4000);

  let res;
  try {
    res = await fetch(API_BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new Error('Cannot reach the server. Check your internet connection.');
  } finally {
    clearTimeout(slowTimer);
  }

  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && Auth.isLoggedIn() && !path.startsWith('/auth/login')) {
    // token expired - clear it so the user logs in again
    localStorage.removeItem('gw_token');
    localStorage.removeItem('gw_user');
  }
  if (!res.ok) throw new Error(data.error || 'Something went wrong.');
  return data;
}

// Build "?a=1&b=2" from an object, skipping empty values
function queryString(obj) {
  const params = new URLSearchParams();
  Object.entries(obj).forEach(([k, v]) => { if (v !== '' && v != null && v !== false) params.set(k, v); });
  const s = params.toString();
  return s ? `?${s}` : '';
}

// Centralized API helper for talking to our Express backend.
// Every request automatically attaches the saved JWT token when present.

const TOKEN_KEY = 'quizify_token';
const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export async function apiRequest(endpoint, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}/api${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      'Unable to reach the QUIZIFY server. Make sure the backend API is running.'
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }

  return data;
}

// Grouped API methods for cleaner imports inside pages and components
export const authApi = {
  register: (payload) =>
    apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => apiRequest('/auth/me'),
};

export const quizApi = {
  list: ({ subject = '', search = '' } = {}) => {
    const params = new URLSearchParams();
    if (subject && subject !== 'All') params.set('subject', subject);
    if (search.trim()) params.set('search', search.trim());
    const qs = params.toString();
    return apiRequest(`/quizzes${qs ? `?${qs}` : ''}`);
  },
  getForPlay: (id) => apiRequest(`/quizzes/${id}`),
  getForAdmin: (id) => apiRequest(`/quizzes/${id}/admin`),
  create: (payload) =>
    apiRequest('/quizzes', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id, payload) =>
    apiRequest(`/quizzes/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  remove: (id) => apiRequest(`/quizzes/${id}`, { method: 'DELETE' }),
  submit: (id, payload) =>
    apiRequest(`/quizzes/${id}/submit`, { method: 'POST', body: JSON.stringify(payload) }),
};

export const attemptApi = {
  myHistory: () => apiRequest('/attempts/my'),
  getById: (id) => apiRequest(`/attempts/${id}`),
};

export const leaderboardApi = {
  list: (subject = '') => {
    const qs = subject && subject !== 'All' ? `?subject=${encodeURIComponent(subject)}` : '';
    return apiRequest(`/leaderboard${qs}`);
  },
};

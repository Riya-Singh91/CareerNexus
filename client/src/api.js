
const API_BASE = import.meta.env.VITE_API_URL || '/api';

export async function apiRequest(endpoint, options = {}) {
  const isFormData = options.body instanceof FormData;

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    credentials: 'include',
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const detailMsg = data.details && data.details.length > 0 ? data.details.join(' ') : '';
    const message = detailMsg || data.error || 'Something went wrong. Please try again.';
    const err = new Error(message);
    err.status = response.status;
    err.details = data.details || [];
    throw err;
  }

  return data;
}

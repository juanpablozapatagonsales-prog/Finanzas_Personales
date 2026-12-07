const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();

if (import.meta.env.PROD && !configuredApiUrl) {
  throw new Error('VITE_API_URL debe estar configurado para producción.');
}

export const API_BASE_URL = (
  configuredApiUrl ||
  (import.meta.env.DEV ? 'http://localhost:4000' : '')
).replace(/\/$/, '');

// Clave donde el módulo de autenticación guarda el JWT
export const TOKEN_KEY = 'token';

export class ApiClientError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export async function apiRequest(path, { method = 'GET', body, params } = {}) {
  const query = params ? `?${new URLSearchParams(params)}` : '';
  const token = localStorage.getItem(TOKEN_KEY);

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}${query}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiClientError('No se pudo conectar con el servidor', 0);
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new ApiClientError(
      data.message || 'Error en la solicitud',
      response.status,
    );
    if (Number.isInteger(data.transactionsCount)) {
      error.transactionsCount = data.transactionsCount;
    }
    throw error;
  }
  return data;
}

export const apiClient = {
  get: (path, params) => apiRequest(path, { params }),
  post: (path, body) => apiRequest(path, { method: 'POST', body }),
  patch: (path, body) => apiRequest(path, { method: 'PATCH', body }),
  put: (path, body) => apiRequest(path, { method: 'PUT', body }),
  delete: (path) => apiRequest(path, { method: 'DELETE' }),
};

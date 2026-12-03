import { TOKEN_KEY } from "../../../shared/services/apiClient.js";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:4000"
).replace(/\/$/, "");

async function request(path, { method = "GET", body, token } = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(
      json.details?.[0] ||
        json.message ||
        "No se pudo conectar con el servidor",
    );
    error.status = res.status;
    throw error;
  }
  return json.data;
}

export const loginRequest = (email, password) =>
  request("/api/auth/login", { method: "POST", body: { email, password } });

export const registerRequest = (name, email, password) =>
  request("/api/auth/register", {
    method: "POST",
    body: { name, email, password },
  });

export const profileRequest = (token) =>
  request("/api/auth/profile", { token });

export const updateProfileRequest = (token, changes) =>
  request("/api/auth/profile", { method: "PUT", body: changes, token });

// El token se guarda en el navegador para que la sesión sobreviva al recargar.
export const tokenStorage = {
  get() {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set(value) {
    try {
      localStorage.setItem(TOKEN_KEY, value);
    } catch {
      /* almacenamiento bloqueado: la sesión dura solo esta pestaña */
    }
  },
  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* nada que borrar */
    }
  },
};

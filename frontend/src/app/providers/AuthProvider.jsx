import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthContext } from "../../features/auth/hooks/authContext.js";
import {
  loginRequest,
  registerRequest,
  profileRequest,
  updateProfileRequest,
  tokenStorage,
} from "../../features/auth/services/authService.js";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => tokenStorage.get());
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(tokenStorage.get()));

  // Al abrir la app: si hay token guardado, comprueba que siga siendo válido.
  useEffect(() => {
    const saved = tokenStorage.get();
    if (!saved) return;
    let cancelled = false;
    profileRequest(saved)
      .then((data) => !cancelled && setUser(data))
      .catch(() => {
        if (!cancelled) {
          tokenStorage.clear();
          setToken(null);
        }
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await loginRequest(email, password);
    tokenStorage.set(data.token);
    setToken(data.token);
    setUser(data.user);
  }, []);

  const register = useCallback(
    async (name, email, password) => {
      await registerRequest(name, email, password);
      await login(email, password); // después de registrarse entra directo
    },
    [login],
  );

  const logout = useCallback(() => {
    tokenStorage.clear();
    setToken(null);
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    async (changes) => {
      const data = await updateProfileRequest(token, changes);
      setUser(data);
    },
    [token],
  );

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      updateProfile,
    }),
    [user, token, loading, login, register, logout, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

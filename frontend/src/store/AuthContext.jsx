/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchCurrentUser, logoutAdmin } from '../pages/login/service/loginService';

const TOKEN_KEY = 'cleverpe_token';
const USER_KEY = 'cleverpe_user';

const AuthContext = createContext(null);
// i guess its not needed now as we are refering to session
function readStoredAuth() {
  const localUser = localStorage.getItem(USER_KEY);
  const localToken = localStorage.getItem(TOKEN_KEY);
  if (localUser) {
    try {
      return { token: localToken || null, user: JSON.parse(localUser) };
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
  }

  const sessionUser = sessionStorage.getItem(USER_KEY);
  const sessionToken = sessionStorage.getItem(TOKEN_KEY);
  if (sessionUser) {
    try {
      return { token: sessionToken || null, user: JSON.parse(sessionUser) };
    } catch {
      sessionStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(USER_KEY);
    }
  }

  return { token: null, user: null };
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => readStoredAuth());

  useEffect(() => {
    let active = true;
    fetchCurrentUser()
      .then((user) => {
        if (!active || !user) return;
        setAuth((prev) => ({ ...prev, user }));
        if (localStorage.getItem(USER_KEY)) {
          localStorage.setItem(USER_KEY, JSON.stringify(user));
        } else if (sessionStorage.getItem(USER_KEY)) {
          sessionStorage.setItem(USER_KEY, JSON.stringify(user));
        }
      })
      .catch((err) => {
        if (!active) return;
        if (err?.response?.status === 401) {
          localStorage.removeItem(TOKEN_KEY);
          localStorage.removeItem(USER_KEY);
          sessionStorage.removeItem(TOKEN_KEY);
          sessionStorage.removeItem(USER_KEY);
          setAuth({ token: null, user: null });
        }
      });

    return () => {
      active = false;
    };
  }, []);// need to update dependence array

  const login = useCallback((authData, rememberMe = true) => {
    const token = authData?.token || null;
    const user = authData?.user || null;

    if (!user) return;

    const targetStorage = rememberMe ? localStorage : sessionStorage;
    const otherStorage = rememberMe ? sessionStorage : localStorage;

    otherStorage.removeItem(TOKEN_KEY);
    otherStorage.removeItem(USER_KEY);

    if (token) {
      targetStorage.setItem(TOKEN_KEY, token);
    } else {
      targetStorage.removeItem(TOKEN_KEY);
    }
    targetStorage.setItem(USER_KEY, JSON.stringify(user));

    setAuth({ token, user });
  }, []);

  const logout = useCallback(async () => {
    await logoutAdmin();
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    setAuth({ token: null, user: null });
  }, []);

  const value = useMemo(
    () => ({
      user: auth.user,
      token: auth.token,
      isAuthenticated: Boolean(auth.user),
      login,
      logout,
    }),
    [auth, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const AuthContext = createContext(null);

async function postAuthRequest(endpoint, payload) {
  const response = await fetch(`/api/auth/${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    cache: "no-store",
  });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Authentication failed. Please try again.");
  }

  return data;
}

async function verifySavedSession() {
  const response = await fetch("/api/auth/me", {
    cache: "no-store",
  });
  const data = await response.json().catch(() => ({}));

  if (!response.ok || !data.user) {
    throw new Error(data.error || "Could not verify your session.");
  }

  return { user: data.user, expiresAt: data.expiresAt || null };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [sessionExpiresAt, setSessionExpiresAt] = useState(null);
  const [ready, setReady] = useState(false);
  const [authNotice, setAuthNotice] = useState("");

  const updateUser = useCallback((nextUser) => setUser(nextUser), []);
  const clearUser = useCallback(() => {
    setUser(null);
    setSessionExpiresAt(null);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function restoreSession() {
      try {
        const response = await fetch("/api/auth/me", {
          cache: "no-store",
          signal: controller.signal,
        });

        if (response.status === 401) {
          setUser(null);
          return;
        }

        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data.error || "Could not verify your session.");
        }
        setUser(data.user || null);
        setSessionExpiresAt(data.expiresAt || null);
      } catch (error) {
        if (!controller.signal.aborted) {
          setUser(null);
          setSessionExpiresAt(null);
          setAuthNotice(
            error instanceof Error
              ? error.message
              : "Could not verify your session."
          );
        }
      } finally {
        if (!controller.signal.aborted) setReady(true);
      }
    }

    restoreSession();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!user || !sessionExpiresAt) return undefined;

    const delay = Math.max(
      sessionExpiresAt * 1000 - Date.now() + 1000,
      0
    );
    const timeout = setTimeout(() => {
      setUser(null);
      setSessionExpiresAt(null);
      const expiredMessage = "Your session expired. Please log in again.";
      setAuthNotice(expiredMessage);
      fetch("/api/auth/logout", { method: "POST", cache: "no-store" })
        .then((response) => {
          if (!response.ok) {
            setAuthNotice(
              `${expiredMessage} The saved session could not be cleared.`
            );
          }
        })
        .catch(() => {
          setAuthNotice(
            `${expiredMessage} The saved session could not be cleared.`
          );
        });
    }, delay);

    return () => clearTimeout(timeout);
  }, [user, sessionExpiresAt]);

  async function login(mail, password) {
    await postAuthRequest("login", { mail, password });
    const verifiedSession = await verifySavedSession();
    setUser(verifiedSession.user);
    setSessionExpiresAt(verifiedSession.expiresAt);
    setAuthNotice("");
    return verifiedSession.user;
  }

  async function signup(name, mail, password) {
    const data = await postAuthRequest("signup", { name, mail, password });
    if (data.authenticated) {
      const verifiedSession = await verifySavedSession();
      setUser(verifiedSession.user);
      setSessionExpiresAt(verifiedSession.expiresAt);
    } else {
      setUser(null);
      setSessionExpiresAt(null);
    }
    setAuthNotice("");
    return data;
  }

  async function logout() {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error("Could not clear the saved session. Please try again.");
      }
      setAuthNotice("");
    } finally {
      setUser(null);
      setSessionExpiresAt(null);
    }
  }

  const value = useMemo(
    () => ({
      user,
      ready,
      authNotice,
      updateUser,
      clearUser,
      clearAuthNotice: () => setAuthNotice(""),
      login,
      signup,
      logout,
    }),
    [user, ready, authNotice, updateUser, clearUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider.");
  }
  return context;
}

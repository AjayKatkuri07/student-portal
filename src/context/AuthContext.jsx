import { createContext, useContext, useState, useEffect } from "react";
import { login as loginOnServer } from "../utils/userStore";

const AuthContext = createContext(null);

const STORAGE_KEY = "student_portal_auth";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Restore session on first load (persists login across refresh)
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
    setAuthLoading(false);
  }, []);

  async function login(email, password) {
    // Credentials are checked server-side (server/index.js) against
    // server/data/users.json — the password never leaves that check.
    const safeUser = await loginOnServer(email, password);

    // Fake a signed token so the flow mirrors a real JWT-based login
    const fakeToken = btoa(`${safeUser.id}:${Date.now()}`);
    const session = { ...safeUser, token: fakeToken };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    setUser(session);
    return session;
  }

  function logout() {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }

  // Merges a patch (e.g. new CGPA/name) into the current session after
  // the server confirms the update, so the UI reflects it immediately
  // without requiring a re-login.
  function updateSession(patch) {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...patch };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }

  const value = {
    user,
    isAuthenticated: !!user,
    authLoading,
    login,
    logout,
    updateSession,
    hasRole: (role) => user?.role === role,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}

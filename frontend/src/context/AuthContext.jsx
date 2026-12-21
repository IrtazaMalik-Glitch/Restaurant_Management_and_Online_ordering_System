// context/AuthContext.jsx
// Stores the logged-in user so every component can know who is logged in.
import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true until we know if a user is logged in

  // When the app starts, ask the backend who is logged in (using the cookie)
  useEffect(() => {
    api
      .get("/auth/me")
      .then((res) => setUser(res.data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  // The login cookie is shared by ALL tabs of the browser. If you log in as someone
  // else in another tab, this tab would still show the old user. So every time you
  // come back to this tab, we ask the server who is logged in now.
  useEffect(() => {
    const checkLoggedInUser = () => {
      if (document.visibilityState !== "visible") return;
      api
        .get("/auth/me")
        .then((res) => {
          const current = res.data.user;
          // Only update when the account really changed (avoids needless re-renders)
          setUser((old) => {
            const oldId = old ? old._id : null;
            const newId = current ? current._id : null;
            return oldId === newId && old?.role === current?.role ? old : current;
          });
        })
        .catch(() => {}); // network problem: keep what we have
    };

    window.addEventListener("focus", checkLoggedInUser);
    document.addEventListener("visibilitychange", checkLoggedInUser);
    return () => {
      window.removeEventListener("focus", checkLoggedInUser);
      document.removeEventListener("visibilitychange", checkLoggedInUser);
    };
  }, []);

  const login = async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    setUser(res.data.user);
    return res.data.user;
  };

  const register = async (name, email, password) => {
    const res = await api.post("/auth/register", { name, email, password });
    setUser(res.data.user);
    return res.data.user;
  };

  const logout = async () => {
    await api.post("/auth/logout");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook so components can write: const { user } = useAuth();
export const useAuth = () => useContext(AuthContext);

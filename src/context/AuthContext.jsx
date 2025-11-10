// src/context/AuthContext.jsx
import React, { createContext, useContext, useEffect, useState } from "react";

const KEY = "app_user";
const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setUser(JSON.parse(raw));
    } catch (e) { /* ignore */ }
  }, []);

 
  const login = (role = "student", name = "Demo User", email = "") => {
    const u = { id: Date.now().toString(36), name, role, email: email || "" };
    localStorage.setItem(KEY, JSON.stringify(u));
    setUser(u);
  };

  
  const updateUser = (patch) => {
    const next = { ...user, ...patch };
    localStorage.setItem(KEY, JSON.stringify(next));
    setUser(next);
  };

  const logout = () => {
    localStorage.removeItem(KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

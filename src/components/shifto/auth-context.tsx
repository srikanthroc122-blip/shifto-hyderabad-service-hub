import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api, apiBaseUrl, setAccessToken, type User } from "@/lib/api/client";
import { useQueryClient } from "@tanstack/react-query";
interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string, role: User["role"]) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: User) => void;
}
const AuthContext = createContext<AuthContextValue | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    if (!apiBaseUrl()) {
      setLoading(false);
      return;
    }
    api
      .me()
      .then((u) => {
        if (active) setUser(u);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  async function login(email: string, password: string, role: User["role"]) {
    const result = await api.login(email, password, role);
    setAccessToken(result.access_token);
    setUser(result.user);
  }
  async function logout() {
    await queryClient.cancelQueries();
    await api.logout();
    queryClient.clear();
    setAccessToken(null);
    setUser(null);
  }
  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateUser: setUser }}>
      {children}
    </AuthContext.Provider>
  );
}
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("AuthProvider is required");
  return value;
}

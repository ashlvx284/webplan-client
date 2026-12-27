"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import api from "@/lib/api";
import { signOut, useSession } from "@/lib/auth-client";
import type { AppUser } from "@/lib/types";

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  refreshUser: async () => {},
  logout: async () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const { data: session, isPending } = useSession();
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  const syncJwtAndUser = useCallback(async () => {
    try {
      const res = await api.post("/api/users/jwt");
      if (res.data?.success && res.data?.token) {
        localStorage.setItem("wedplan_token", res.data.token);
        setUser(res.data.user);
      } else {
        setUser(null);
      }
    } catch {
      localStorage.removeItem("wedplan_token");
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPending) return;
    if (session?.user) {
      syncJwtAndUser();
    } else {
      localStorage.removeItem("wedplan_token");
      setUser(null);
      setLoading(false);
    }
  }, [session, isPending, syncJwtAndUser]);

  const refreshUser = useCallback(async () => {
    try {
      const res = await api.get("/api/users/me");
      if (res.data?.success && res.data?.user) {
        setUser(res.data.user);
      }
    } catch {
      setUser(null);
    }
  }, []);

  const logout = useCallback(async () => {
    await signOut();
    localStorage.removeItem("wedplan_token");
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, refreshUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { loginUser, registerUser } from "@/app/actions/auth";

export type UserRole = "VTUBER" | "FAN" | "ADMIN";
export type StreamStatus = "OFFLINE" | "LIVE" | "SCHEDULED";

export interface User {
  id: string;
  username: string;
  email: string;
  displayName: string;
  role: UserRole;
  bio: string;
  avatarUrl: string;
  bannerUrl: string;
  streamStatus: StreamStatus;
  streamUrl?: string;
  scheduleText?: string;
  commissionStatus: boolean;
  commissionInfo?: string;
  live2dModelUrl?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (usernameOrEmail: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (input: { username: string; email: string; displayName: string; password: string; role: "VTUBER" | "FAN" }) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateUser: (fields: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("vnet_session");
      if (saved) {
        setUser(JSON.parse(saved));
      } else if (pathname !== "/login" && pathname !== "/register") {
        router.push("/login");
      }
      setLoading(false);
    }
  }, [pathname, router]);

  const login = async (usernameOrEmail: string, password: string) => {
    setLoading(true);
    try {
      const res = await loginUser(usernameOrEmail, password);
      if (res.success && res.user) {
        setUser(res.user as User);
        localStorage.setItem("vnet_session", JSON.stringify(res.user));
        router.push("/");
        return { success: true };
      }
      return { success: false, error: res.error };
    } catch {
      return { success: false, error: "Đã xảy ra lỗi hệ thống" };
    } finally {
      setLoading(false);
    }
  };

  const register = async (input: { username: string; email: string; displayName: string; password: string; role: "VTUBER" | "FAN" }) => {
    setLoading(true);
    try {
      const res = await registerUser(input);
      if (res.success && res.user) {
        const u: User = {
          ...res.user,
          bio: res.user.bio || "",
          avatarUrl: res.user.avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${res.user.username}`,
          bannerUrl: res.user.bannerUrl || "",
          commissionStatus: false,
        };
        setUser(u);
        localStorage.setItem("vnet_session", JSON.stringify(u));
        router.push("/");
        return { success: true };
      }
      return { success: false, error: res.error };
    } catch {
      return { success: false, error: "Không thể kết nối máy chủ" };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("vnet_session");
    router.push("/login");
  };

  const updateUser = (fields: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return null;
      const updated = { ...prev, ...fields };
      localStorage.setItem("vnet_session", JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}

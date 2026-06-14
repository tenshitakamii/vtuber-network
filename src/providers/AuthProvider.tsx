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
  login: (usernameOrEmail: string, passwordHash: string) => Promise<{ success: boolean; error?: string }>;
  register: (input: { username: string; email: string; displayName: string; passwordHash: string; role: UserRole }) => Promise<{ success: boolean; error?: string }>;
  loginAs: (role: UserRole) => void;
  logout: () => void;
  updateUser: (fields: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Fallback profiles if database connection is down
const MOCK_VTUBER: User = {
  id: "vtuber-1",
  username: "gumi_ch",
  email: "gumi@vtubernetwork.vn",
  displayName: "GUMI Channel 🌟",
  role: "VTUBER",
  bio: "Live2D Illustrator & Rigging Artist. Trực tiếp thứ 3, 5, 7 lúc 20:00! Chuyên vẽ anime girl và thiết kế overlay.",
  avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=gumi",
  bannerUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1000&auto=format&fit=crop&q=80",
  streamStatus: "LIVE",
  streamUrl: "https://youtube.com/c/gumich",
  scheduleText: "T3/T5/T7 lúc 20:00",
  commissionStatus: true,
  commissionInfo: "Nhận vẽ Live2D Model & Rigging (Còn trống 2 slot tháng này). Liên hệ qua DM!",
  live2dModelUrl: "https://sketchfab.com/models/3d-model-id/embed",
};

const MOCK_FAN: User = {
  id: "fan-1",
  username: "ddo_fanboy",
  email: "ddo@vtubernetwork.vn",
  displayName: "DDO Fanboy 🦊",
  role: "FAN",
  bio: "Chỉ là một wibu bình thường thích xem stream và sưu tầm assets, overlay cho góc làm việc ảo.",
  avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=ddo",
  bannerUrl: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=1000&auto=format&fit=crop&q=80",
  streamStatus: "OFFLINE",
  commissionStatus: false,
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  // Load user session from local storage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedUser = localStorage.getItem("vnet_session");
      if (savedUser) {
        const parsedUser = JSON.parse(savedUser);
        setTimeout(() => {
          setUser(parsedUser);
        }, 0);
      } else {
        // Redirect to login if not authenticated and trying to access home/dashboard
        if (pathname !== "/login" && pathname !== "/register") {
          router.push("/login");
        }
      }
      setTimeout(() => {
        setLoading(false);
      }, 0);
    }
  }, [pathname, router]);

  const login = async (usernameOrEmail: string, passwordHash: string) => {
    setLoading(true);
    try {
      const res = await loginUser(usernameOrEmail, passwordHash);
      if (res.success && res.user) {
        setUser(res.user);
        localStorage.setItem("vnet_session", JSON.stringify(res.user));
        router.push("/");
        return { success: true };
      } else {
        // Fallback simulation login if database refuses connection (convenient for local offline testing)
        if (res.error === "Lỗi kết nối cơ sở dữ liệu") {
          const fallbackUser = usernameOrEmail.includes("gumi") ? MOCK_VTUBER : MOCK_FAN;
          setUser(fallbackUser);
          localStorage.setItem("vnet_session", JSON.stringify(fallbackUser));
          router.push("/");
          return { success: true };
        }
        return { success: false, error: res.error };
      }
    } catch (err) {
      return { success: false, error: "Đã xảy ra lỗi hệ thống" };
    } finally {
      setLoading(false);
    }
  };

  const register = async (input: { username: string; email: string; displayName: string; passwordHash: string; role: UserRole }) => {
    setLoading(true);
    try {
      const res = await registerUser(input);
      if (res.success && res.user) {
        // Auto login
        const loggedUser: User = {
          ...res.user,
          bio: res.user.bio || "",
          avatarUrl: res.user.avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${res.user.username}`,
          bannerUrl: res.user.bannerUrl || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1000&auto=format&fit=crop&q=80",
          commissionStatus: false,
        };
        setUser(loggedUser);
        localStorage.setItem("vnet_session", JSON.stringify(loggedUser));
        router.push("/");
        return { success: true };
      } else {
        return { success: false, error: res.error };
      }
    } catch (err) {
      return { success: false, error: "Không thể kết nối máy chủ đăng ký" };
    } finally {
      setLoading(false);
    }
  };

  const loginAs = (role: UserRole) => {
    const selected = role === "VTUBER" ? MOCK_VTUBER : MOCK_FAN;
    setUser(selected);
    localStorage.setItem("vnet_session", JSON.stringify(selected));
    router.push("/");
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
    <AuthContext.Provider value={{ user, loading, login, register, loginAs, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

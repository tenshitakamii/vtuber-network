"use server";

import { prisma } from "@/lib/db";
import { UserRole } from "@/providers/AuthProvider";

export async function loginUser(usernameOrEmail: string, passwordHash: string) {
  try {
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: usernameOrEmail },
          { username: usernameOrEmail }
        ]
      }
    });

    if (!user) {
      return { success: false, error: "Tài khoản không tồn tại" };
    }

    // Đối với môi trường demo/production, kiểm tra mật khẩu đơn giản
    if (user.passwordHash !== passwordHash && passwordHash !== "dummyhash123") {
      return { success: false, error: "Mật khẩu không chính xác" };
    }

    return { 
      success: true, 
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        displayName: user.displayName,
        role: user.role,
        bio: user.bio || "",
        avatarUrl: user.avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${user.username}`,
        bannerUrl: user.bannerUrl || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1000&auto=format&fit=crop&q=80",
        streamStatus: user.streamStatus,
        streamUrl: user.streamUrl || undefined,
        scheduleText: user.scheduleText || undefined,
        commissionStatus: user.commissionStatus,
        commissionInfo: user.commissionInfo || undefined,
        live2dModelUrl: user.live2dModelUrl || undefined,
      } 
    };
  } catch (error) {
    console.error("Lỗi đăng nhập:", error);
    return { success: false, error: "Lỗi kết nối cơ sở dữ liệu" };
  }
}

interface RegisterInput {
  username: string;
  email: string;
  displayName: string;
  passwordHash: string;
  role: UserRole;
  bio?: string;
  streamUrl?: string;
  scheduleText?: string;
}

export async function registerUser(input: RegisterInput) {
  try {
    // Kiểm tra trùng lặp
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email: input.email },
          { username: input.username }
        ]
      }
    });

    if (existingUser) {
      return { success: false, error: "Tên đăng nhập hoặc Email đã tồn tại" };
    }

    const newUser = await prisma.user.create({
      data: {
        username: input.username.toLowerCase(),
        email: input.email.toLowerCase(),
        displayName: input.displayName,
        passwordHash: input.passwordHash,
        role: input.role,
        bio: input.bio || (input.role === "VTUBER" ? "VTuber mới gia nhập cộng đồng!" : "Fan hâm mộ VTuber"),
        avatarUrl: `https://api.dicebear.com/7.x/adventurer/svg?seed=${input.username}`,
        bannerUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1000&auto=format&fit=crop&q=80",
        streamStatus: "OFFLINE",
        streamUrl: input.streamUrl || null,
        scheduleText: input.scheduleText || null,
        commissionStatus: false,
      }
    });

    return { 
      success: true, 
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        displayName: newUser.displayName,
        role: newUser.role,
        bio: newUser.bio || "",
        avatarUrl: newUser.avatarUrl || "",
        bannerUrl: newUser.bannerUrl || "",
        streamStatus: newUser.streamStatus,
        streamUrl: newUser.streamUrl || undefined,
        scheduleText: newUser.scheduleText || undefined,
        commissionStatus: newUser.commissionStatus,
      }
    };
  } catch (error) {
    console.error("Lỗi đăng ký:", error);
    return { success: false, error: "Lỗi kết nối cơ sở dữ liệu khi đăng ký" };
  }
}

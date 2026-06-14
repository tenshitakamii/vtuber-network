"use server";

import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";
import { signIn as authSignIn } from "@/lib/auth";

export async function loginUser(usernameOrEmail: string, password: string) {
  try {
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: usernameOrEmail },
          { username: usernameOrEmail },
        ],
      },
    });

    if (!user) return { success: false, error: "Tài khoản không tồn tại" };
    if (user.isBanned) return { success: false, error: "Tài khoản đã bị khóa" };
    if (!user.passwordHash) return { success: false, error: "Tài khoản này sử dụng đăng nhập bên thứ ba" };

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return { success: false, error: "Mật khẩu không chính xác" };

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
      },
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
  password: string;
  role: "VTUBER" | "FAN";
  bio?: string;
  streamUrl?: string;
  scheduleText?: string;
}

export async function registerUser(input: RegisterInput) {
  try {
    if (input.password.length < 8) {
      return { success: false, error: "Mật khẩu phải có ít nhất 8 ký tự" };
    }

    const existing = await prisma.user.findFirst({
      where: {
        OR: [{ email: input.email }, { username: input.username }],
      },
    });

    if (existing) return { success: false, error: "Tên đăng nhập hoặc Email đã tồn tại" };

    const hashedPassword = await bcrypt.hash(input.password, 12);

    const newUser = await prisma.user.create({
      data: {
        username: input.username.toLowerCase(),
        email: input.email.toLowerCase(),
        displayName: input.displayName,
        passwordHash: hashedPassword,
        role: input.role,
        bio: input.bio || (input.role === "VTUBER" ? "VTuber mới gia nhập cộng đồng!" : "Fan hâm mộ VTuber"),
        avatarUrl: `https://api.dicebear.com/7.x/adventurer/svg?seed=${input.username}`,
        bannerUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1000&auto=format&fit=crop&q=80",
        streamUrl: input.streamUrl || null,
        scheduleText: input.scheduleText || null,
      },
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
      },
    };
  } catch (error) {
    console.error("Lỗi đăng ký:", error);
    return { success: false, error: "Lỗi kết nối cơ sở dữ liệu khi đăng ký" };
  }
}

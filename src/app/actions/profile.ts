"use server";

import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";

export async function updateProfile(userId: string, data: {
  displayName?: string;
  bio?: string;
  avatarUrl?: string;
  bannerUrl?: string;
  streamUrl?: string;
  scheduleText?: string;
  commissionInfo?: string;
  commissionStatus?: boolean;
}) {
  try {
    await prisma.user.update({ where: { id: userId }, data });
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("Profile update error:", error);
    return { success: false, error: "Không thể cập nhật hồ sơ" };
  }
}

export async function changePassword(userId: string, currentPassword: string, newPassword: string) {
  try {
    if (newPassword.length < 8) return { success: false, error: "Mật khẩu mới phải có ít nhất 8 ký tự" };

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.passwordHash) return { success: false, error: "Không tìm thấy tài khoản" };

    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) return { success: false, error: "Mật khẩu hiện tại không đúng" };

    const hashed = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({ where: { id: userId }, data: { passwordHash: hashed } });
    return { success: true };
  } catch { return { success: false, error: "Đã xảy ra lỗi" }; }
}

export async function getUserProfile(username: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { username },
      select: {
        id: true, username: true, email: true, displayName: true, role: true, bio: true,
        avatarUrl: true, bannerUrl: true, streamStatus: true, streamUrl: true,
        scheduleText: true, commissionStatus: true, commissionInfo: true,
        createdAt: true, isBanned: true,
        _count: { select: { posts: true, followers: true, following: true } },
      },
    });
    return user;
  } catch { return null; }
}

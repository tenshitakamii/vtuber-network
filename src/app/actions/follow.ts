"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function toggleFollow(followerId: string, followingId: string) {
  try {
    if (followerId === followingId) return { success: false };
    const existing = await prisma.follow.findUnique({
      where: { followerId_followingId: { followerId, followingId } },
    });

    if (existing) {
      await prisma.follow.delete({ where: { followerId_followingId: { followerId, followingId } } });
      revalidatePath("/");
      return { success: true, following: false };
    }

    await prisma.follow.create({ data: { followerId, followingId } });
    await prisma.notification.create({
      data: { senderId: followerId, receiverId: followingId, type: "FOLLOW", content: "đã theo dõi bạn." },
    });
    revalidatePath("/");
    return { success: true, following: true };
  } catch (error) {
    console.error("Follow error:", error);
    return { success: false };
  }
}

export async function getFollowCounts(userId: string) {
  try {
    const [followers, following] = await Promise.all([
      prisma.follow.count({ where: { followingId: userId } }),
      prisma.follow.count({ where: { followerId: userId } }),
    ]);
    return { followers, following };
  } catch { return { followers: 0, following: 0 }; }
}

export async function isFollowing(followerId: string, followingId: string) {
  try {
    const f = await prisma.follow.findUnique({
      where: { followerId_followingId: { followerId, followingId } },
    });
    return !!f;
  } catch { return false; }
}

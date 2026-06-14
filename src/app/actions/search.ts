"use server";

import { prisma } from "@/lib/db";

export async function searchUsers(query: string, limit = 10) {
  if (!query.trim()) return [];
  try {
    const users = await prisma.user.findMany({
      where: {
        isBanned: false,
        OR: [
          { username: { contains: query, mode: "insensitive" } },
          { displayName: { contains: query, mode: "insensitive" } },
        ],
      },
      select: { id: true, username: true, displayName: true, avatarUrl: true, role: true, streamStatus: true },
      take: limit,
    });
    return users;
  } catch { return []; }
}

export async function searchPosts(query: string, limit = 20) {
  if (!query.trim()) return [];
  try {
    const posts = await prisma.post.findMany({
      where: { content: { contains: query, mode: "insensitive" } },
      include: {
        user: { select: { displayName: true, username: true, avatarUrl: true, role: true, streamStatus: true } },
        likes: { select: { userId: true } },
        replies: { select: { id: true } },
        reposts: { select: { id: true } },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    return posts.map((p) => ({
      id: p.id,
      user: { ...p.user, avatarUrl: p.user.avatarUrl || "" },
      content: p.content,
      mediaUrl: p.mediaUrls[0] || undefined,
      likesCount: p.likes.length,
      repostsCount: p.reposts.length,
      repliesCount: p.replies.length,
      isLiked: false,
      isBookmarked: false,
      createdAt: p.createdAt.toLocaleDateString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
    }));
  } catch { return []; }
}

export async function getTrendingHashtags(limit = 8) {
  try {
    const tags = await prisma.postHashtag.groupBy({
      by: ["hashtagName"],
      _count: { hashtagName: true },
      orderBy: { _count: { hashtagName: "desc" } },
      take: limit,
    });
    return tags.map((t) => ({ name: t.hashtagName, count: t._count.hashtagName }));
  } catch { return []; }
}

export async function getLiveVTubers() {
  try {
    return await prisma.user.findMany({
      where: { streamStatus: "LIVE", role: "VTUBER", isBanned: false },
      select: { id: true, username: true, displayName: true, avatarUrl: true, streamUrl: true },
    });
  } catch { return []; }
}

export async function getFeaturedProducts(limit = 4) {
  try {
    const products = await prisma.product.findMany({
      where: { isHidden: false },
      include: { seller: { select: { displayName: true, username: true, avatarUrl: true } } },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    return products.map((p) => ({
      id: p.id,
      title: p.title,
      price: `${Number(p.price).toLocaleString("vi-VN")} ₫`,
      seller: p.seller.username,
      image: p.mediaUrls[0] || "",
    }));
  } catch { return []; }
}

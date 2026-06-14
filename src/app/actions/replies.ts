"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function getPostWithReplies(postId: string, currentUserId?: string) {
  try {
    const post = await prisma.post.findUnique({
      where: { id: postId },
      include: {
        user: { select: { displayName: true, username: true, avatarUrl: true, role: true, streamStatus: true } },
        likes: true, bookmarks: true,
        reposts: { select: { id: true } },
        replies: {
          include: {
            user: { select: { displayName: true, username: true, avatarUrl: true, role: true, streamStatus: true } },
            likes: true, replies: { select: { id: true } }, reposts: { select: { id: true } },
          },
          orderBy: { createdAt: "asc" },
        },
      },
    });
    if (!post) return null;

    const mapPost = (p: typeof post) => ({
      id: p.id,
      user: { ...p.user, avatarUrl: p.user.avatarUrl || "" },
      content: p.content,
      mediaUrl: p.mediaUrls[0] || undefined,
      likesCount: p.likes.length,
      repostsCount: p.reposts.length,
      repliesCount: p.replies?.length || 0,
      isLiked: currentUserId ? p.likes.some((l) => l.userId === currentUserId) : false,
      isBookmarked: currentUserId ? (p as typeof post).bookmarks?.some((b) => b.userId === currentUserId) : false,
      createdAt: p.createdAt.toLocaleDateString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
    });

    return {
      ...mapPost(post),
      replies: post.replies.map((r) => ({
        ...mapPost(r as unknown as typeof post),
      })),
    };
  } catch (error) {
    console.error("Get post error:", error);
    return null;
  }
}

export async function createReply(parentPostId: string, userId: string, content: string, mediaUrl?: string) {
  try {
    const parent = await prisma.post.findUnique({ where: { id: parentPostId } });
    if (!parent) return { success: false };

    const reply = await prisma.post.create({
      data: { userId, content, parentId: parentPostId, mediaUrls: mediaUrl ? [mediaUrl] : [] },
    });

    if (parent.userId !== userId) {
      await prisma.notification.create({
        data: { senderId: userId, receiverId: parent.userId, type: "REPLY", postId: parentPostId, content: "đã trả lời bài viết của bạn." },
      });
    }

    revalidatePath("/");
    return { success: true, reply };
  } catch { return { success: false }; }
}

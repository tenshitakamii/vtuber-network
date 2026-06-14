"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function getPosts(currentUserId?: string) {
  try {
    const rawPosts = await prisma.post.findMany({
      include: {
        user: {
          select: {
            displayName: true,
            username: true,
            avatarUrl: true,
            role: true,
            streamStatus: true,
          }
        },
        likes: true,
        bookmarks: true,
        reposts: {
          select: { id: true }
        },
        replies: {
          select: { id: true }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    // Map to interface format
    return rawPosts.map((post) => {
      const isLiked = currentUserId ? post.likes.some((l) => l.userId === currentUserId) : false;
      const isBookmarked = currentUserId ? post.bookmarks.some((b) => b.userId === currentUserId) : false;

      return {
        id: post.id,
        user: {
          displayName: post.user.displayName,
          username: post.user.username,
          avatarUrl: post.user.avatarUrl || "https://api.dicebear.com/7.x/adventurer/svg?seed=placeholder",
          role: post.user.role,
          streamStatus: post.user.streamStatus,
        },
        content: post.content,
        mediaUrl: post.mediaUrls[0] || undefined,
        likesCount: post.likes.length,
        repostsCount: post.reposts.length,
        repliesCount: post.replies.length,
        isLiked,
        isBookmarked,
        createdAt: post.createdAt.toLocaleDateString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
    });
  } catch (error) {
    console.error("Lỗi khi lấy danh sách bài viết:", error);
    return [];
  }
}

export async function createPost(userId: string, content: string, mediaUrl?: string) {
  try {
    const mediaUrls = mediaUrl ? [mediaUrl] : [];
    const newPost = await prisma.post.create({
      data: {
        userId,
        content,
        mediaUrls,
      }
    });

    revalidatePath("/");
    return { success: true, post: newPost };
  } catch (error) {
    console.error("Lỗi khi đăng bài viết:", error);
    return { success: false, error: "Không thể đăng bài viết" };
  }
}

export async function toggleLike(postId: string, userId: string) {
  try {
    const existingLike = await prisma.like.findUnique({
      where: {
        userId_postId: {
          userId,
          postId
        }
      }
    });

    const post = await prisma.post.findUnique({
      where: { id: postId }
    });

    if (!post) throw new Error("Bài viết không tồn tại");

    if (existingLike) {
      await prisma.like.delete({
        where: {
          userId_postId: {
            userId,
            postId
          }
        }
      });

      revalidatePath("/");
      return { success: true, liked: false };
    } else {
      await prisma.like.create({
        data: {
          userId,
          postId
        }
      });

      // Tạo thông báo
      if (post.userId !== userId) {
        await prisma.notification.create({
          data: {
            senderId: userId,
            receiverId: post.userId,
            type: "LIKE",
            postId,
            content: "đã thích bài viết của bạn.",
          }
        });
      }

      revalidatePath("/");
      return { success: true, liked: true };
    }
  } catch (error) {
    console.error("Lỗi khi thích bài đăng:", error);
    return { success: false };
  }
}

export async function toggleBookmark(postId: string, userId: string) {
  try {
    const existingBookmark = await prisma.bookmark.findUnique({
      where: {
        userId_postId: {
          userId,
          postId
        }
      }
    });

    if (existingBookmark) {
      await prisma.bookmark.delete({
        where: {
          userId_postId: {
            userId,
            postId
          }
        }
      });
      revalidatePath("/");
      return { success: true, bookmarked: false };
    } else {
      await prisma.bookmark.create({
        data: {
          userId,
          postId
        }
      });
      revalidatePath("/");
      return { success: true, bookmarked: true };
    }
  } catch (error) {
    console.error("Lỗi khi bookmark bài viết:", error);
    return { success: false };
  }
}

export async function repost(postId: string, userId: string) {
  try {
    const post = await prisma.post.findUnique({
      where: { id: postId }
    });

    if (!post) throw new Error("Bài viết không tồn tại");

    // Tạo bài repost mới (tham chiếu đến bài gốc)
    const newRepost = await prisma.post.create({
      data: {
        userId,
        content: `Reposted: ${post.content.slice(0, 50)}...`,
        repostOfId: postId,
      }
    });

    // Tạo thông báo cho chủ sở hữu bài viết
    if (post.userId !== userId) {
      await prisma.notification.create({
        data: {
          senderId: userId,
          receiverId: post.userId,
          type: "REPOST",
          postId,
          content: "đã chia sẻ lại bài viết của bạn.",
        }
      });
    }

    revalidatePath("/");
    return { success: true, repost: newRepost };
  } catch (error) {
    console.error("Lỗi khi chia sẻ lại bài viết:", error);
    return { success: false };
  }
}

export async function sendTip(postId: string, senderId: string, receiverId: string, amount: number, message?: string) {
  try {
    const transaction = await prisma.tippingTransaction.create({
      data: {
        senderId,
        receiverId,
        postId,
        amount,
        message,
      }
    });

    // Tạo thông báo donate
    await prisma.notification.create({
      data: {
        senderId,
        receiverId,
        type: "TIP",
        postId,
        content: `đã donate ${amount.toLocaleString("vi-VN")} ₫ kèm tin nhắn: "${message || "Chúc bạn stream vui vẻ!"}"`,
      }
    });

    revalidatePath("/");
    return { success: true, transaction };
  } catch (error) {
    console.error("Lỗi khi thực hiện donate:", error);
    return { success: false };
  }
}

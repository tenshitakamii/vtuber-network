"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function getNotifications(receiverId: string) {
  try {
    const rawNotifications = await prisma.notification.findMany({
      where: {
        receiverId,
      },
      include: {
        sender: {
          select: {
            displayName: true,
            username: true,
            avatarUrl: true,
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    return rawNotifications.map((notif) => ({
      id: notif.id,
      sender: {
        displayName: notif.sender?.displayName || "Hệ thống",
        username: notif.sender?.username || "system",
        avatarUrl: notif.sender?.avatarUrl || "https://api.dicebear.com/7.x/adventurer/svg?seed=system",
      },
      type: notif.type,
      content: notif.content,
      time: notif.createdAt.toLocaleDateString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit"
      }),
      isRead: notif.isRead,
    }));
  } catch (error) {
    console.error("Lỗi khi lấy thông báo:", error);
    return [];
  }
}

export async function getDMs(userAId: string, userBId: string) {
  try {
    const rawDMs = await prisma.directMessage.findMany({
      where: {
        OR: [
          { senderId: userAId, receiverId: userBId },
          { senderId: userBId, receiverId: userAId }
        ]
      },
      orderBy: {
        createdAt: "asc"
      }
    });

    return rawDMs.map((dm) => ({
      id: dm.id,
      senderId: dm.senderId,
      text: dm.content,
      time: dm.createdAt.toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit"
      })
    }));
  } catch (error) {
    console.error("Lỗi khi lấy tin nhắn:", error);
    return [];
  }
}

export async function sendDM(senderId: string, receiverId: string, content: string) {
  try {
    const newDM = await prisma.directMessage.create({
      data: {
        senderId,
        receiverId,
        content,
      }
    });

    // Tạo thông báo tin nhắn mới nếu bên nhận chưa đọc
    await prisma.notification.create({
      data: {
        receiverId,
        senderId,
        type: "DM",
        content: "đã gửi tin nhắn trực tiếp cho bạn.",
      }
    });

    revalidatePath("/");
    return { 
      success: true, 
      message: {
        id: newDM.id,
        senderId: newDM.senderId,
        text: newDM.content,
        time: newDM.createdAt.toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit"
        })
      }
    };
  } catch (error) {
    console.error("Lỗi khi gửi tin nhắn:", error);
    return { success: false, error: "Không thể gửi tin nhắn" };
  }
}

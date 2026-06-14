"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function getProducts() {
  try {
    const rawProducts = await prisma.product.findMany({
      include: {
        seller: {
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

    return rawProducts.map((prod) => ({
      id: prod.id,
      title: prod.title,
      description: prod.description,
      price: Number(prod.price),
      category: prod.category,
      mediaUrl: prod.mediaUrls[0] || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=500&auto=format&fit=crop&q=80",
      seller: {
        displayName: prod.seller.displayName,
        username: prod.seller.username,
        avatarUrl: prod.seller.avatarUrl || "https://api.dicebear.com/7.x/adventurer/svg?seed=placeholder",
      },
      isDigital: prod.isDigital,
      stock: prod.stock,
    }));
  } catch (error) {
    console.error("Lỗi khi lấy danh sách sản phẩm:", error);
    return [];
  }
}

export async function createOrder(buyerId: string, productId: string) {
  try {
    const product = await prisma.product.findUnique({
      where: { id: productId }
    });

    if (!product) throw new Error("Sản phẩm không tồn tại");

    if (product.stock === 0) {
      return { success: false, error: "Sản phẩm đã hết hàng" };
    }

    // Tạo đơn hàng mới
    const order = await prisma.order.create({
      data: {
        buyerId,
        productId,
        quantity: 1,
        totalPrice: product.price,
        status: "COMPLETED",
      }
    });

    // Cập nhật số lượng kho hàng (trừ phi không giới hạn stock = -1)
    if (product.stock > 0) {
      await prisma.product.update({
        where: { id: productId },
        data: { stock: product.stock - 1 }
      });
    }

    // Gửi thông báo cho Người mua (hướng dẫn tải file tài nguyên)
    await prisma.notification.create({
      data: {
        receiverId: buyerId,
        senderId: product.sellerId,
        type: "ORDER",
        orderId: order.id,
        content: `Đơn hàng đã thanh toán thành công! Bạn có thể tải ngay tài nguyên '${product.title}' của bạn.`,
      }
    });

    // Gửi thông báo cho Người bán (đã bán được sản phẩm)
    await prisma.notification.create({
      data: {
        receiverId: product.sellerId,
        senderId: buyerId,
        type: "ORDER",
        orderId: order.id,
        content: `đã mua sản phẩm '${product.title}' của bạn. Số tiền thanh toán: ${Number(product.price).toLocaleString("vi-VN")} ₫`,
      }
    });

    revalidatePath("/");
    return { success: true, order };
  } catch (error) {
    console.error("Lỗi khi thanh toán đơn hàng:", error);
    return { success: false, error: "Đã xảy ra lỗi khi thanh toán" };
  }
}

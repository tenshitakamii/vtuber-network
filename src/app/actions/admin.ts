"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function getDashboardStats() {
  try {
    const [users, vtubers, fans, posts, products, orders, tips] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: "VTUBER" } }),
      prisma.user.count({ where: { role: "FAN" } }),
      prisma.post.count(),
      prisma.product.count(),
      prisma.order.count(),
      prisma.tippingTransaction.aggregate({ _sum: { amount: true } }),
    ]);

    const revenue = await prisma.order.aggregate({
      where: { status: "COMPLETED" },
      _sum: { totalPrice: true },
    });

    return {
      users, vtubers, fans, posts, products, orders,
      totalTips: Number(tips._sum.amount || 0),
      totalRevenue: Number(revenue._sum.totalPrice || 0),
    };
  } catch { return { users: 0, vtubers: 0, fans: 0, posts: 0, products: 0, orders: 0, totalTips: 0, totalRevenue: 0 }; }
}

export async function getAllUsers(page = 1, search = "", roleFilter = "") {
  const take = 20;
  const skip = (page - 1) * take;
  const where: Record<string, unknown> = {};

  if (search) {
    where.OR = [
      { username: { contains: search, mode: "insensitive" } },
      { displayName: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
    ];
  }
  if (roleFilter) where.role = roleFilter;

  try {
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where: where as never,
        select: {
          id: true, username: true, displayName: true, email: true, role: true,
          avatarUrl: true, isBanned: true, createdAt: true,
          _count: { select: { posts: true, followers: true } },
        },
        orderBy: { createdAt: "desc" },
        take, skip,
      }),
      prisma.user.count({ where: where as never }),
    ]);
    return { users, total, pages: Math.ceil(total / take) };
  } catch { return { users: [], total: 0, pages: 0 }; }
}

export async function toggleBanUser(userId: string) {
  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || user.role === "ADMIN") return { success: false };
    await prisma.user.update({ where: { id: userId }, data: { isBanned: !user.isBanned } });
    revalidatePath("/admin");
    return { success: true, banned: !user.isBanned };
  } catch { return { success: false }; }
}

export async function adminDeleteUser(userId: string) {
  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || user.role === "ADMIN") return { success: false };
    await prisma.user.delete({ where: { id: userId } });
    revalidatePath("/admin");
    return { success: true };
  } catch { return { success: false }; }
}

export async function adminDeletePost(postId: string) {
  try {
    await prisma.post.delete({ where: { id: postId } });
    revalidatePath("/admin");
    return { success: true };
  } catch { return { success: false }; }
}

export async function getAllPosts(page = 1, search = "") {
  const take = 20;
  const skip = (page - 1) * take;
  const where = search ? { content: { contains: search, mode: "insensitive" as const } } : {};

  try {
    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where,
        include: { user: { select: { username: true, displayName: true, role: true } } },
        orderBy: { createdAt: "desc" },
        take, skip,
      }),
      prisma.post.count({ where }),
    ]);
    return { posts, total, pages: Math.ceil(total / take) };
  } catch { return { posts: [], total: 0, pages: 0 }; }
}

export async function getAllProducts(page = 1) {
  const take = 20;
  const skip = (page - 1) * take;
  try {
    const [products, total] = await Promise.all([
      prisma.product.findMany({
        include: { seller: { select: { username: true, displayName: true } } },
        orderBy: { createdAt: "desc" },
        take, skip,
      }),
      prisma.product.count(),
    ]);
    return { products, total, pages: Math.ceil(total / take) };
  } catch { return { products: [], total: 0, pages: 0 }; }
}

export async function toggleHideProduct(productId: string) {
  try {
    const prod = await prisma.product.findUnique({ where: { id: productId } });
    if (!prod) return { success: false };
    await prisma.product.update({ where: { id: productId }, data: { isHidden: !prod.isHidden } });
    revalidatePath("/admin");
    return { success: true, hidden: !prod.isHidden };
  } catch { return { success: false }; }
}

export async function getAllOrders(page = 1, statusFilter = "") {
  const take = 20;
  const skip = (page - 1) * take;
  const where = statusFilter ? { status: statusFilter as never } : {};

  try {
    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          buyer: { select: { username: true, displayName: true } },
          product: { select: { title: true } },
        },
        orderBy: { createdAt: "desc" },
        take, skip,
      }),
      prisma.order.count({ where }),
    ]);
    return { orders, total, pages: Math.ceil(total / take) };
  } catch { return { orders: [], total: 0, pages: 0 }; }
}

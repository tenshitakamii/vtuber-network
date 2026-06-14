import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";

dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Seeding...");

  await prisma.notification.deleteMany();
  await prisma.directMessage.deleteMany();
  await prisma.tippingTransaction.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.like.deleteMany();
  await prisma.bookmark.deleteMany();
  await prisma.postHashtag.deleteMany();
  await prisma.post.deleteMany();
  await prisma.follow.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();

  const hash = (pw: string) => bcrypt.hashSync(pw, 12);

  // Users
  const admin = await prisma.user.create({
    data: {
      id: "admin-1",
      username: "admin",
      email: "admin@vtubernetwork.vn",
      passwordHash: hash("Admin@VTNet2026"),
      displayName: "VT-NET Admin 🛡️",
      role: "ADMIN",
      bio: "Quản trị viên hệ thống VTuber Network.",
      avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=admin",
      bannerUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1000&auto=format&fit=crop&q=80",
    },
  });

  const gumi = await prisma.user.create({
    data: {
      id: "vtuber-1",
      username: "gumi_ch",
      email: "gumi@vtubernetwork.vn",
      passwordHash: hash("VTuber@2026"),
      displayName: "GUMI Channel 🌟",
      role: "VTUBER",
      bio: "Live2D Illustrator & Rigging Artist. Trực tiếp thứ 3, 5, 7 lúc 20:00!",
      avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=gumi",
      bannerUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1000&auto=format&fit=crop&q=80",
      streamStatus: "LIVE",
      streamUrl: "https://youtube.com/c/gumich",
      scheduleText: "T3/T5/T7 lúc 20:00",
      commissionStatus: true,
      commissionInfo: "Nhận vẽ Live2D Model & Rigging. Còn trống 2 slot.",
    },
  });

  const rigart = await prisma.user.create({
    data: {
      id: "vtuber-2",
      username: "rigart_studio",
      email: "rigart@vtubernetwork.vn",
      passwordHash: hash("VTuber@2026"),
      displayName: "RigArt_Studio 🎨",
      role: "VTUBER",
      bio: "Chuyên thiết kế Live2D chuyên nghiệp cho VTubers toàn cầu.",
      avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=art",
      bannerUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1000&auto=format&fit=crop&q=80",
    },
  });

  const lily = await prisma.user.create({
    data: {
      id: "vtuber-3",
      username: "shylily_ok",
      email: "lily@vtubernetwork.vn",
      passwordHash: hash("VTuber@2026"),
      displayName: "Shylily 🐋",
      role: "VTUBER",
      bio: "Womp womp! Orca VTuber thích chơi game cùng người hâm mộ.",
      avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=lily",
      bannerUrl: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=1000&auto=format&fit=crop&q=80",
    },
  });

  const fan = await prisma.user.create({
    data: {
      id: "fan-1",
      username: "ddo_fanboy",
      email: "ddo@vtubernetwork.vn",
      passwordHash: hash("VTuber@2026"),
      displayName: "DDO Fanboy 🦊",
      role: "FAN",
      bio: "Wibu bình thường thích xem stream và sưu tầm assets.",
      avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=ddo",
      bannerUrl: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=1000&auto=format&fit=crop&q=80",
    },
  });

  console.log("👥 Users created");

  // Follows
  await prisma.follow.createMany({
    data: [
      { followerId: fan.id, followingId: gumi.id },
      { followerId: fan.id, followingId: lily.id },
      { followerId: lily.id, followingId: gumi.id },
    ],
  });

  // Posts
  const post1 = await prisma.post.create({
    data: {
      id: "post-1", userId: gumi.id,
      content: "Chào cả nhà! Mình lên sóng lúc 20:00 tối nay để hoàn thiện rigging cho mẫu Live2D mới. Ghé xem ủng hộ nha! #VTuberVN #Live2D",
      mediaUrls: ["https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=80"],
    },
  });

  const post2 = await prisma.post.create({
    data: {
      id: "post-2", userId: rigart.id,
      content: "Vừa hoàn thành overlay Cyberpunk Neon cực đẹp. Đặt hàng ở Marketplace nhé! #CommissionOpen #VTuberAsset",
      mediaUrls: ["https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80"],
    },
  });

  const post3 = await prisma.post.create({
    data: {
      id: "post-3", userId: lily.id,
      content: "Womp womp! Cảm ơn mọi người vì buổi stream hôm qua nhé. Tuần sau có stream sinh nhật!!! 🎉",
    },
  });

  console.log("📝 Posts created");

  // Interactions
  await prisma.like.create({ data: { userId: fan.id, postId: post2.id } });
  await prisma.bookmark.create({ data: { userId: fan.id, postId: post3.id } });

  // Products
  await prisma.product.create({
    data: {
      id: "prod-1", sellerId: gumi.id,
      title: "Mẫu Live2D Girl Anime (Full Rigging & PSD)",
      description: "Model Live2D chuyên nghiệp, đầy đủ biểu cảm, tương thích VTube Studio.",
      price: 3500000, category: "LIVE2D_MODEL",
      mediaUrls: ["https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?w=500&auto=format&fit=crop&q=80"],
      isDigital: true, stock: 1,
    },
  });

  const overlayProd = await prisma.product.create({
    data: {
      id: "prod-2", sellerId: rigart.id,
      title: "Animated Stream Overlay Pack - Cyberpunk Neon",
      description: "Bộ Kit Overlay hoàn chỉnh: Màn hình chờ, khung Webcam, hộp chat.",
      price: 250000, category: "OVERLAY",
      mediaUrls: ["https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=500&auto=format&fit=crop&q=80"],
      isDigital: true, stock: -1,
    },
  });

  await prisma.product.create({
    data: {
      id: "prod-3", sellerId: gumi.id,
      title: "Custom Chibi Emotes - Gói 5 biểu cảm",
      description: "Chibi emotes dễ thương theo yêu cầu. PNG trong suốt, chuẩn Twitch/YouTube.",
      price: 450000, category: "COMMISSION",
      mediaUrls: ["https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=500&auto=format&fit=crop&q=80"],
      isDigital: true, stock: 5,
    },
  });

  console.log("🛍️ Products created");

  // DMs
  await prisma.directMessage.createMany({
    data: [
      { senderId: fan.id, receiverId: gumi.id, content: "Chào Gumi! Mình muốn hỏi về commission.", createdAt: new Date("2026-06-14T16:04:00Z") },
      { senderId: gumi.id, receiverId: fan.id, content: "Chào bạn! Mình vẫn còn nhận slot nhé. Gửi reference được không?", createdAt: new Date("2026-06-14T16:06:00Z") },
    ],
  });

  // Notifications
  await prisma.notification.createMany({
    data: [
      { id: "notif-1", senderId: fan.id, receiverId: gumi.id, type: "LIKE", content: "đã thích bài viết của bạn.", isRead: false },
      { id: "notif-2", senderId: lily.id, receiverId: gumi.id, type: "FOLLOW", content: "đã theo dõi bạn.", isRead: true },
    ],
  });

  console.log("🎉 Seed hoàn tất!");
  await pool.end();
}

main().catch((e) => { console.error("❌", e); process.exit(1); });

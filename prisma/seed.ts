import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import dotenv from "dotenv";

dotenv.config();

const pool = new Pool({ 
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : undefined
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Bắt đầu gieo hạt dữ liệu (seeding)...");

  // Xóa dữ liệu cũ theo thứ tự ràng buộc khóa ngoại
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
  await prisma.user.deleteMany();

  console.log("🧹 Đã làm sạch cơ sở dữ liệu cũ.");

  // 1. Tạo Người dùng (Users)
  const gumi = await prisma.user.create({
    data: {
      id: "vtuber-1",
      username: "gumi_ch",
      email: "gumi@vtubernetwork.vn",
      passwordHash: "dummyhash123",
      displayName: "GUMI Channel 🌟",
      role: "VTUBER",
      bio: "Live2D Illustrator & Rigging Artist. Trực tiếp thứ 3, 5, 7 lúc 20:00! Chuyên vẽ anime girl và thiết kế overlay.",
      avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=gumi",
      bannerUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1000&auto=format&fit=crop&q=80",
      streamStatus: "LIVE",
      streamUrl: "https://youtube.com/c/gumich",
      scheduleText: "T3/T5/T7 lúc 20:00",
      commissionStatus: true,
      commissionInfo: "Nhận vẽ Live2D Model & Rigging (Còn trống 2 slot tháng này). Liên hệ qua DM!",
      live2dModelUrl: "https://sketchfab.com/models/3d-model-id/embed",
    },
  });

  const rigart = await prisma.user.create({
    data: {
      id: "vtuber-2",
      username: "rigart_studio",
      email: "rigart@vtubernetwork.vn",
      passwordHash: "dummyhash123",
      displayName: "RigArt_Studio 🎨",
      role: "VTUBER",
      bio: "Chuyên vẽ vẽ & làm chuyển động Live2D chuyên nghiệp cho VTubers toàn cầu. Mở nhận commission thiết kế overlay động.",
      avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=art",
      bannerUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1000&auto=format&fit=crop&q=80",
      streamStatus: "OFFLINE",
      commissionStatus: false,
    },
  });

  const lily = await prisma.user.create({
    data: {
      id: "vtuber-3",
      username: "shylily_ok",
      email: "lily@vtubernetwork.vn",
      passwordHash: "dummyhash123",
      displayName: "Shylily 🐋",
      role: "VTUBER",
      bio: "Womp womp! Orca VTuber thích tương tác, chơi game cùng người hâm mộ. Stream vào thứ 2, 4, 6 hàng tuần.",
      avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=lily",
      bannerUrl: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=1000&auto=format&fit=crop&q=80",
      streamStatus: "OFFLINE",
      commissionStatus: false,
    },
  });

  const fan = await prisma.user.create({
    data: {
      id: "fan-1",
      username: "ddo_fanboy",
      email: "ddo@vtubernetwork.vn",
      passwordHash: "dummyhash123",
      displayName: "DDO Fanboy 🦊",
      role: "FAN",
      bio: "Chỉ là một wibu bình thường thích xem stream và sưu tầm assets, overlay cho góc làm việc ảo.",
      avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=ddo",
      bannerUrl: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=1000&auto=format&fit=crop&q=80",
      streamStatus: "OFFLINE",
      commissionStatus: false,
    },
  });

  console.log("👥 Đã gieo người dùng xong.");

  // 2. Tạo Bài đăng (Posts)
  const post1 = await prisma.post.create({
    data: {
      id: "post-1",
      userId: gumi.id,
      content: "Chào cả nhà! Mình chuẩn bị lên sóng lúc 20:00 tối nay để tiếp tục hoàn thiện rigging cho mẫu Live2D mới này nhé. Mọi người ghé xem ủng hộ nha! #VTuberVN #Live2D #VTuberModel",
      mediaUrls: ["https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=80"],
    },
  });

  const post2 = await prisma.post.create({
    data: {
      id: "post-2",
      userId: rigart.id,
      content: "Vừa hoàn thành xong project overlay phong cách Cyberpunk Neon cực đẹp cho một bạn VTuber ẩn danh. Các bạn thấy sao? Chi tiết đặt hàng có ở link Marketplace bên dưới nhé! #CommissionOpen #VTuberAsset",
      mediaUrls: ["https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80"],
    },
  });

  const post3 = await prisma.post.create({
    data: {
      id: "post-3",
      userId: lily.id,
      content: "Womp womp! Cảm ơn mọi người vì buổi stream ngập tràn tiếng cười hôm qua nhé. Tuần sau chúng ta sẽ có lịch stream đặc biệt mừng sinh nhật!!! Mọi người chuẩn bị tinh thần chưa? 🎉",
    },
  });

  console.log("📝 Đã gieo bài đăng xong.");

  // 3. Tạo Tương tác (Likes, Bookmarks)
  await prisma.like.create({
    data: {
      userId: fan.id,
      postId: post2.id,
    },
  });

  await prisma.bookmark.create({
    data: {
      userId: fan.id,
      postId: post3.id,
    },
  });

  console.log("👍 Đã gieo tương tác (Like, Bookmark) xong.");

  // 4. Tạo Sản phẩm (Products)
  await prisma.product.create({
    data: {
      id: "prod-1",
      sellerId: gumi.id,
      title: "Mẫu Live2D Girl Anime (Full Rigging & PSD)",
      description: "Model Live2D thiết kế chuyên nghiệp, đầy đủ các biểu cảm (Vui, Buồn, Giận, Ngại ngùng), sẵn sàng sử dụng trong VTube Studio. Tương thích hoàn toàn với iOS camera tracking.",
      price: 3500000,
      category: "LIVE2D_MODEL",
      mediaUrls: ["https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?w=500&auto=format&fit=crop&q=80"],
      isDigital: true,
      stock: 1,
    },
  });

  const overlayProd = await prisma.product.create({
    data: {
      id: "prod-2",
      sellerId: rigart.id,
      title: "Animated Stream Overlay Pack - Cyberpunk Neon",
      description: "Bộ Kit Overlay hoàn chỉnh gồm: Màn hình chờ stream (Starting Soon, Be Right Back, Ending), khung Webcam chat, hộp chat, và các nút thông tin xã hội động.",
      price: 250000,
      category: "OVERLAY",
      mediaUrls: ["https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=500&auto=format&fit=crop&q=80"],
      isDigital: true,
      stock: -1, // Không giới hạn
    },
  });

  await prisma.product.create({
    data: {
      id: "prod-3",
      sellerId: gumi.id,
      title: "Custom Chibi Emotes - Gói 5 biểu cảm",
      description: "Nhận thiết kế chibi emotes dễ thương theo yêu cầu dựa trên hình ảnh VTuber của bạn. Định dạng file PNG trong suốt, các size chuẩn 112px, 56px, 28px để up trực tiếp lên Twitch/YouTube.",
      price: 450000,
      category: "COMMISSION",
      mediaUrls: ["https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=500&auto=format&fit=crop&q=80"],
      isDigital: true,
      stock: 5,
    },
  });

  console.log("🛍️ Đã gieo sản phẩm xong.");

  // 5. Tạo Tin nhắn trực tiếp (Direct Messages)
  await prisma.directMessage.createMany({
    data: [
      {
        senderId: fan.id,
        receiverId: gumi.id,
        content: "Chào bạn Gumi! Mình rất thích mẫu Live2D model của bạn. Mình muốn hỏi xem bạn còn nhận làm commission không ạ?",
        createdAt: new Date("2026-06-14T16:04:00Z"),
      },
      {
        senderId: gumi.id,
        receiverId: fan.id,
        content: "Chào bạn! Hiện tại mình vẫn còn nhận slot rigging và vẽ Live2D nhé. Bạn có thể cho mình biết ý tưởng sơ bộ hoặc gửi reference được không?",
        createdAt: new Date("2026-06-14T16:06:00Z"),
      },
      {
        senderId: fan.id,
        receiverId: gumi.id,
        content: "Tuyệt quá! Mình muốn làm một mẫu Vtuber cáo hồng dễ thương, phong cách ngọt ngào. Để mình chuẩn bị file mô tả chi tiết gửi bạn nhé!",
        createdAt: new Date("2026-06-14T16:08:00Z"),
      },
    ],
  });

  console.log("💬 Đã gieo tin nhắn trực tiếp xong.");

  // 6. Tạo Thông báo (Notifications)
  await prisma.notification.createMany({
    data: [
      {
        id: "notif-1",
        senderId: fan.id,
        receiverId: gumi.id,
        type: "LIKE",
        content: "đã thích bài viết của bạn.",
        isRead: false,
      },
      {
        id: "notif-2",
        senderId: lily.id,
        receiverId: gumi.id,
        type: "REPOST",
        content: "đã chia sẻ lại bài viết của bạn.",
        isRead: true,
      },
      {
        id: "notif-3",
        senderId: fan.id,
        receiverId: rigart.id,
        type: "ORDER",
        content: `đã mua sản phẩm '${overlayProd.title}' của bạn.`,
        isRead: true,
      },
    ],
  });

  console.log("🔔 Đã gieo thông báo xong.");
  console.log("🎉 Quá trình seeding hoàn tất thành công!");
  
  await pool.end();
}

main()
  .catch((e) => {
    console.error("❌ Seeding thất bại:", e);
    process.exit(1);
  });

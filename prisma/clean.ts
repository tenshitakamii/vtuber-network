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
  console.log("🧹 Bắt đầu xóa toàn bộ dữ liệu mẫu trong Database...");

  // Xóa dữ liệu theo thứ tự ràng buộc khóa ngoại
  const notif = await prisma.notification.deleteMany();
  const dm = await prisma.directMessage.deleteMany();
  const tip = await prisma.tippingTransaction.deleteMany();
  const order = await prisma.order.deleteMany();
  const product = await prisma.product.deleteMany();
  const like = await prisma.like.deleteMany();
  const bookmark = await prisma.bookmark.deleteMany();
  const hashtag = await prisma.postHashtag.deleteMany();
  const post = await prisma.post.deleteMany();
  const follow = await prisma.follow.deleteMany();
  const user = await prisma.user.deleteMany();

  console.log(`✅ Đã xóa:`);
  console.log(`- ${notif.count} thông báo`);
  console.log(`- ${dm.count} tin nhắn`);
  console.log(`- ${tip.count} lượt donate`);
  console.log(`- ${order.count} đơn hàng`);
  console.log(`- ${product.count} sản phẩm`);
  console.log(`- ${like.count} lượt thích`);
  console.log(`- ${bookmark.count} lượt bookmark`);
  console.log(`- ${post.count} bài đăng`);
  console.log(`- ${user.count} người dùng`);
  console.log("🎉 Cơ sở dữ liệu đã sạch hoàn toàn cho môi trường Production!");

  await pool.end();
}

main()
  .catch((e) => {
    console.error("❌ Lỗi khi dọn dẹp Database:", e);
    process.exit(1);
  });

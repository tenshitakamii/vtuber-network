import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-dark text-text-main">
      <div className="text-center flex flex-col items-center gap-4 p-8">
        <div className="text-8xl font-heading text-transparent bg-clip-text bg-gradient-to-r from-primary to-cta">404</div>
        <h1 className="text-xl font-bold text-white">Trang không tồn tại</h1>
        <p className="text-sm text-text-muted max-w-sm">Trang bạn đang tìm kiếm có thể đã bị xóa hoặc không tồn tại trên VTuber Network.</p>
        <Link href="/" className="mt-4 px-6 py-3 rounded-xl font-heading text-sm uppercase block-btn-primary cursor-pointer">
          Về trang chủ
        </Link>
      </div>
    </div>
  );
}

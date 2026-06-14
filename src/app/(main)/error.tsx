"use client";

export default function MainError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] p-8 text-center">
      <div className="text-4xl font-heading text-cta mb-4">⚠️</div>
      <h2 className="text-lg font-bold text-white mb-2">Đã xảy ra lỗi</h2>
      <p className="text-sm text-text-muted mb-6 max-w-sm">{error.message || "Có lỗi không mong muốn. Vui lòng thử lại."}</p>
      <button onClick={reset} className="px-6 py-3 rounded-xl font-heading text-sm uppercase block-btn-primary cursor-pointer">Thử lại</button>
    </div>
  );
}

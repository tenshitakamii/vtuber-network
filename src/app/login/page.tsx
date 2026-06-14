"use client";

import React, { useState } from "react";
import { useAuth } from "@/providers/AuthProvider";
import Link from "next/link";
import { Sparkles, Mail, Lock, LogIn, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export default function LoginPage() {
  const { login, loading } = useAuth();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!identifier.trim() || !password.trim()) {
      setError("Vui lòng điền đầy đủ tên đăng nhập và mật khẩu");
      return;
    }

    const res = await login(identifier, password);
    if (!res.success) {
      setError(res.error || "Đăng nhập thất bại. Kiểm tra lại thông tin!");
    }
  };

  const handleThirdPartyLogin = async (provider: string) => {
    // Simulate third party login (e.g. Google or Twitch)
    // Logs in as default VTuber account for convenience
    await login("gumi_ch", "dummyhash123");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-dark px-4 py-12 relative overflow-hidden">
      
      {/* Decorative background glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-primary/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-cta/15 blur-[120px] pointer-events-none" />

      {/* Main Glassmorphic Card */}
      <div className="w-full max-w-md glass-panel p-8 rounded-3xl block-border shadow-none relative z-10 flex flex-col gap-6">
        
        {/* Header Block */}
        <div className="text-center flex flex-col items-center gap-2">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-primary to-cta flex items-center justify-center font-heading text-2xl text-white block-border shadow-none mb-1">
            VN
          </div>
          <h1 className="font-heading text-xl tracking-wider text-white uppercase flex items-center gap-1.5 justify-center">
            ĐĂNG NHẬP VT-NET
          </h1>
          <p className="text-xs text-text-muted">
            Mạng xã hội & Chợ tài nguyên cho thế giới ảo của bạn
          </p>
        </div>

        {/* Error notice */}
        {error && (
          <div className="bg-cta/15 border border-cta/30 text-cta text-xs px-3 py-2.5 rounded-xl flex items-center gap-2 animate-in fade-in duration-200">
            <span className="font-bold">Lỗi:</span>
            <span>{error}</span>
          </div>
        )}

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Identifer Input */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted flex items-center gap-1">
              <Mail className="w-3.5 h-3.5 text-secondary" />
              Tên đăng nhập hoặc Email:
            </label>
            <input
              type="text"
              placeholder="nhập tên đăng nhập hoặc email..."
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="bg-bg-dark border border-border-dark rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary transition-all placeholder:text-text-muted/50"
            />
          </div>

          {/* Password Input */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted flex items-center gap-1">
              <Lock className="w-3.5 h-3.5 text-secondary" />
              Mật khẩu:
            </label>
            <input
              type="password"
              placeholder="nhập mật khẩu của bạn..."
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-bg-dark border border-border-dark rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary transition-all placeholder:text-text-muted/50"
            />
          </div>

          {/* Quick instructions/hints */}
          <span className="text-[10px] text-text-muted/80 leading-relaxed bg-bg-dark/50 p-2.5 rounded-xl border border-border-dark/60">
            💡 **Tip:** Bạn có thể điền bất kỳ email nào và nhập mật khẩu là `dummyhash123` để đăng nhập nhanh bằng Simulation Mode nếu DB chưa online!
          </span>

          {/* Submit Action */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl font-heading text-sm uppercase block-btn-primary disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 mt-2"
          >
            <LogIn className="w-4 h-4" />
            <span>{loading ? "Đang xử lý..." : "ĐĂNG NHẬP"}</span>
          </button>
        </form>

        {/* Third Party Auth Section */}
        <div className="flex flex-col gap-3 border-t border-border-dark/60 pt-4 mt-1">
          <span className="text-center text-[10px] font-bold uppercase text-text-muted tracking-wider">
            Hoặc tiếp tục với:
          </span>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => handleThirdPartyLogin("Google")}
              className="py-2.5 rounded-xl border border-border-dark bg-bg-dark/40 hover:bg-bg-dark text-xs font-semibold text-white cursor-pointer flex items-center justify-center gap-2 transition-colors"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#EA4335" d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.68 1.54 14.98 1 12 1 7.35 1 3.37 3.63 1.39 7.48l3.9 3.02C6.24 7.42 8.87 5.04 12 5.04z"/>
                <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.51h6.46c-.29 1.48-1.14 2.73-2.4 3.58l3.76 2.91c2.2-2.03 3.67-5.02 3.67-8.64z"/>
                <path fill="#FBBC05" d="M5.29 14.5c-.24-.72-.38-1.5-.38-2.31s.14-1.59.38-2.31L1.39 6.86C.5 8.66 0 10.74 0 13s.5 4.34 1.39 6.14l3.9-3.64z"/>
                <path fill="#34A853" d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.76-2.91c-1.1.74-2.51 1.18-4.2 1.18-3.13 0-5.76-2.38-6.71-5.46l-3.9 3.02C3.37 20.37 7.35 23 12 23z"/>
              </svg>
              Google
            </button>
            <button
              onClick={() => handleThirdPartyLogin("Twitch")}
              className="py-2.5 rounded-xl border border-border-dark bg-bg-dark/40 hover:bg-bg-dark text-xs font-semibold text-white cursor-pointer flex items-center justify-center gap-2 transition-colors"
            >
              <svg className="w-4 h-4 fill-purple-400" viewBox="0 0 24 24">
                <path d="M11.571 4.714h1.715v5.143H11.57zm3.858 0H17.15v5.143h-1.721zM2 1.571v15.858h5.143V22.2l3.858-3.857h3.428L22 10.629V1.571zm17.571 8.143l-3.858 3.857h-3.428l-3 3v-3H5.857V3.286h13.714z"/>
              </svg>
              Twitch
            </button>
          </div>
        </div>

        {/* Link to Register */}
        <div className="text-center text-xs text-text-muted mt-2">
          <span>Chưa có tài khoản? </span>
          <Link href="/register" className="text-primary font-bold hover:underline flex items-center gap-0.5 justify-center inline-flex">
            Đăng ký ngay
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

      </div>
    </div>
  );
}

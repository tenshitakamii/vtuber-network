"use client";

import React, { useState } from "react";
import { useAuth, UserRole } from "@/providers/AuthProvider";
import Link from "next/link";
import { Sparkles, User, Mail, Lock, Tv, Calendar, Heart, ShieldAlert, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

export default function RegisterPage() {
  const { register, loading } = useAuth();
  
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("FAN");
  
  // VTuber specific details
  const [streamUrl, setStreamUrl] = useState("");
  const [scheduleText, setScheduleText] = useState("");

  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!username.trim() || !email.trim() || !displayName.trim() || !password.trim()) {
      setError("Vui lòng điền đầy đủ tất cả thông tin bắt buộc!");
      return;
    }

    if (username.length < 3) {
      setError("Tên đăng nhập phải chứa ít nhất 3 ký tự!");
      return;
    }

    if (password.length < 8) {
      setError("Mật khẩu phải có ít nhất 8 ký tự!");
      return;
    }

    const res = await register({
      username,
      email,
      displayName,
      password,
      role: role as "FAN" | "VTUBER",
    });

    if (!res.success) {
      setError(res.error || "Đăng ký thất bại. Tên đăng nhập hoặc Email có thể đã tồn tại!");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-dark px-4 py-12 relative overflow-hidden">
      
      {/* Background glow effects */}
      <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-primary/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-cta/15 blur-[120px] pointer-events-none" />

      {/* Main glass card */}
      <div className="w-full max-w-lg glass-panel p-8 rounded-3xl block-border shadow-none relative z-10 flex flex-col gap-6">
        
        {/* Header Block */}
        <div className="text-center flex flex-col items-center gap-2">
          <Link href="/login" className="self-start text-xs text-text-muted hover:text-white flex items-center gap-1 transition-colors mb-2">
            <ArrowLeft className="w-3.5 h-3.5" />
            Quay lại Đăng nhập
          </Link>
          <h1 className="font-heading text-xl tracking-wider text-white uppercase flex items-center gap-1.5 justify-center">
            ĐĂNG KÝ TÀI KHOẢN MỚI
          </h1>
          <p className="text-xs text-text-muted">
            Gia nhập VT-NET - Mạng xã hội cho cộng đồng VTuber lớn nhất Việt Nam
          </p>
        </div>

        {/* Error notification */}
        {error && (
          <div className="bg-cta/15 border border-cta/30 text-cta text-xs px-3 py-2.5 rounded-xl flex items-center gap-2 animate-in fade-in duration-200">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form Inputs */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          
          {/* Grid fields */}
          <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
            {/* Username */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-secondary" />
                Tên đăng nhập (Bắt buộc):
              </label>
              <input
                type="text"
                placeholder="vd: shironeko_ch"
                value={username}
                onChange={(e) => setUsername(e.target.value.replace(/\s+/g, ""))}
                className="bg-bg-dark border border-border-dark rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary transition-all placeholder:text-text-muted/40"
              />
            </div>

            {/* Email */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-secondary" />
                Email:
              </label>
              <input
                type="email"
                placeholder="email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-bg-dark border border-border-dark rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary transition-all placeholder:text-text-muted/40"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
            {/* Display name */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-secondary" />
                Tên hiển thị (Display Name):
              </label>
              <input
                type="text"
                placeholder="vd: Shiro Neko Ch. 🐱"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="bg-bg-dark border border-border-dark rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary transition-all placeholder:text-text-muted/40"
              />
            </div>

            {/* Password */}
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
                className="bg-bg-dark border border-border-dark rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary transition-all placeholder:text-text-muted/40"
              />
            </div>
          </div>

          {/* Role selector buttons */}
          <div className="flex flex-col gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
              Bạn là VTuber hay Fan hâm mộ?
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole("VTUBER")}
                className={cn(
                  "py-3 rounded-xl border font-semibold text-xs cursor-pointer flex items-center justify-center gap-2 transition-all block-border shadow-none",
                  role === "VTUBER" 
                    ? "border-cta bg-cta/15 text-white" 
                    : "border-border-dark bg-bg-dark/40 text-text-muted hover:text-white"
                )}
              >
                <Tv className="w-4 h-4 text-cta" />
                <span>Tôi là VTUBER</span>
              </button>
              <button
                type="button"
                onClick={() => setRole("FAN")}
                className={cn(
                  "py-3 rounded-xl border font-semibold text-xs cursor-pointer flex items-center justify-center gap-2 transition-all block-border shadow-none",
                  role === "FAN" 
                    ? "border-primary bg-primary/15 text-white" 
                    : "border-border-dark bg-bg-dark/40 text-text-muted hover:text-white"
                )}
              >
                <Heart className="w-4 h-4 text-primary fill-primary/10" />
                <span>Tôi là FAN HÂM MỘ</span>
              </button>
            </div>
          </div>

          {/* Secondary VTuber Configuration Fields */}
          {role === "VTUBER" && (
            <div className="flex flex-col gap-4 p-4 border border-cta/30 bg-cta/5 rounded-2xl animate-in fade-in slide-in-from-top-2 duration-200">
              <span className="text-[10px] font-bold uppercase tracking-wider text-cta flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                Thông tin kênh VTuber:
              </span>
              
              <div className="grid grid-cols-2 gap-3 max-sm:grid-cols-1">
                {/* Stream link */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-bold uppercase text-text-muted">Link Stream (YouTube/Twitch):</label>
                  <input
                    type="url"
                    placeholder="https://youtube.com/c/kênh_của_bạn"
                    value={streamUrl}
                    onChange={(e) => setStreamUrl(e.target.value)}
                    className="bg-bg-dark border border-border-dark rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cta"
                  />
                </div>

                {/* Stream Schedule */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-bold uppercase text-text-muted">Lịch Live dự kiến:</label>
                  <input
                    type="text"
                    placeholder="vd: Thứ 3/5/7 lúc 20h"
                    value={scheduleText}
                    onChange={(e) => setScheduleText(e.target.value)}
                    className="bg-bg-dark border border-border-dark rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cta"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Action button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl font-heading text-sm uppercase block-btn-primary disabled:opacity-50 cursor-pointer mt-2"
          >
            {loading ? "Đang xử lý..." : "ĐĂNG KÝ TÀI KHOẢN"}
          </button>

        </form>

        {/* Link to login */}
        <div className="text-center text-xs text-text-muted mt-1">
          <span>Đã có tài khoản? </span>
          <Link href="/login" className="text-cta font-bold hover:underline">
            Đăng nhập tại đây
          </Link>
        </div>

      </div>
    </div>
  );
}

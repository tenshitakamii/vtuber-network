"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/providers/AuthProvider";
import {
  Home, Bell, Mail, ShoppingBag, User as UserIcon,
  Search, PlusCircle, LogOut, Settings, Shield
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export default function LeftSidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user) {
      import("@/app/actions/messages").then(({ getNotifications }) =>
        getNotifications(user.id).then((n) => setUnreadCount(n.filter((x) => !x.isRead).length))
      );
    }
  }, [user, pathname]);

  const navItems = [
    { href: "/", label: "Trang chủ", icon: Home },
    { href: "/notifications", label: "Thông báo", icon: Bell, badge: unreadCount },
    { href: "/messages", label: "Tin nhắn", icon: Mail },
    { href: "/marketplace", label: "Chợ Assets", icon: ShoppingBag },
    { href: "/explore", label: "Khám phá", icon: Search },
    { href: `/profile/${user?.username || ""}`, label: "Hồ sơ", icon: UserIcon },
    { href: "/settings", label: "Cài đặt", icon: Settings },
  ];

  return (
    <aside className="flex flex-col h-screen sticky top-0 justify-between p-4 border-r border-border-dark w-[275px] max-lg:w-[80px] max-sm:hidden">
      <div className="flex flex-col gap-6">
        <Link href="/" className="flex items-center gap-3 px-3 py-2">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-primary to-cta flex items-center justify-center font-heading text-xl text-white block-border shadow-none">VN</div>
          <span className="font-heading text-xl tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-cta max-lg:hidden">VT-NET</span>
        </Link>

        <nav className="flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href}
                className={cn("flex items-center gap-4 px-4 py-3.5 rounded-xl text-lg font-semibold transition-all duration-200 cursor-pointer w-full text-left relative group",
                  isActive ? "bg-primary/20 text-white border-l-4 border-primary" : "text-text-muted hover:text-white hover:bg-bg-card/50"
                )}>
                <div className="relative">
                  <Icon className={cn("w-6 h-6", isActive && "text-secondary")} />
                  {item.badge && item.badge > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-cta text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{item.badge}</span>
                  )}
                </div>
                <span className="max-lg:hidden">{item.label}</span>
                <span className="absolute left-[70px] bg-bg-card border border-border-dark px-2 py-1 rounded text-xs text-white opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-150 lg:hidden">{item.label}</span>
              </Link>
            );
          })}

          {user?.role === "ADMIN" && (
            <Link href="/admin"
              className={cn("flex items-center gap-4 px-4 py-3.5 rounded-xl text-lg font-semibold transition-all duration-200 cursor-pointer w-full text-left relative group",
                pathname.startsWith("/admin") ? "bg-amber-500/20 text-amber-300 border-l-4 border-amber-500" : "text-amber-400/70 hover:text-amber-300 hover:bg-amber-500/10"
              )}>
              <Shield className="w-6 h-6" />
              <span className="max-lg:hidden">Admin Panel</span>
            </Link>
          )}
        </nav>

        <Link href="/" className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-heading text-sm uppercase block-btn-cta cursor-pointer">
          <PlusCircle className="w-5 h-5" /><span className="max-lg:hidden">ĐĂNG BÀI</span>
        </Link>
      </div>

      <div className="flex flex-col gap-3 border-t border-border-dark pt-4 mb-2">
        {user && (
          <>
            <div className="flex items-center gap-3 px-2">
              <img src={user.avatarUrl} alt={user.displayName}
                className={cn("w-10 h-10 rounded-full bg-bg-card border-2", user.role === "VTUBER" ? "border-cta" : user.role === "ADMIN" ? "border-amber-500" : "border-primary")} />
              <div className="flex flex-col max-lg:hidden leading-tight">
                <span className="font-semibold text-white truncate max-w-[120px]">{user.displayName}</span>
                <span className="text-xs text-text-muted">@{user.username}</span>
              </div>
            </div>
            <button onClick={logout}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold text-text-muted hover:text-cta hover:bg-cta/10 border border-border-dark cursor-pointer transition-all max-lg:p-2.5">
              <LogOut className="w-4 h-4" /><span className="max-lg:hidden">Đăng xuất</span>
            </button>
          </>
        )}
      </div>
    </aside>
  );
}

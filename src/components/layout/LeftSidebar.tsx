"use client";

import React from "react";
import { useAuth, UserRole } from "@/providers/AuthProvider";
import { 
  Home, 
  Bell, 
  Mail, 
  ShoppingBag, 
  User as UserIcon, 
  Sparkles, 
  Tv, 
  PlusCircle, 
  LogOut, 
  Users 
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface LeftSidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  onOpenPostModal: () => void;
}

export default function LeftSidebar({ currentTab, setCurrentTab, onOpenPostModal }: LeftSidebarProps) {
  const { user, loginAs, logout } = useAuth();

  const navItems = [
    { id: "feed", label: "Trang chủ", icon: Home },
    { id: "notifications", label: "Thông báo", icon: Bell, badge: 3 },
    { id: "messages", label: "Tin nhắn", icon: Mail },
    { id: "marketplace", label: "Chợ Assets", icon: ShoppingBag },
    { id: "profile", label: "Hồ sơ cá nhân", icon: UserIcon },
  ];

  return (
    <aside className="flex flex-col h-screen sticky top-0 justify-between p-4 border-r border-border-dark w-[275px] max-lg:w-[80px] max-sm:hidden">
      {/* Upper Section */}
      <div className="flex flex-col gap-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 px-3 py-2">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-primary to-cta flex items-center justify-center font-heading text-xl text-white block-border shadow-none">
            VN
          </div>
          <span className="font-heading text-xl tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-cta max-lg:hidden">
            VT-NET
          </span>
        </Link>

        {/* Navigation Menu */}
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentTab(item.id)}
                className={cn(
                  "flex items-center gap-4 px-4 py-3.5 rounded-xl text-lg font-semibold transition-all duration-200 cursor-pointer w-full text-left relative group",
                  isActive 
                    ? "bg-primary/20 text-white border-l-4 border-primary" 
                    : "text-text-muted hover:text-white hover:bg-bg-card/50"
                )}
              >
                <div className="relative">
                  <Icon className={cn("w-6 h-6", isActive && "text-secondary")} />
                  {item.badge && item.badge > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-cta text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="max-lg:hidden">{item.label}</span>
                {/* Popover tooltip for collapsed menu */}
                <span className="absolute left-[70px] bg-bg-card border border-border-dark px-2 py-1 rounded text-xs text-white opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-150 lg:hidden">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Cast/Post Button */}
        <button
          onClick={onOpenPostModal}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-heading text-sm uppercase block-btn-cta cursor-pointer"
        >
          <PlusCircle className="w-5 h-5" />
          <span className="max-lg:hidden">ĐĂNG BÀI</span>
        </button>
      </div>

      {/* Bottom Profile Tier Switcher */}
      <div className="flex flex-col gap-4 border-t border-border-dark pt-4 mb-2">
        {user ? (
          <div className="flex flex-col gap-3">
            {/* Quick Profile Info */}
            <div className="flex items-center gap-3 px-2">
              <img
                src={user.avatarUrl}
                alt={user.displayName}
                className={cn(
                  "w-10 h-10 rounded-full bg-bg-card border-2",
                  user.role === "VTUBER" ? "border-cta" : "border-primary"
                )}
              />
              <div className="flex flex-col max-lg:hidden leading-tight">
                <span className="font-semibold text-white truncate max-w-[120px]">
                  {user.displayName}
                </span>
                <span className="text-xs text-text-muted">
                  @{user.username}
                </span>
              </div>
            </div>

            {/* Quick Role Switcher (VTuber <-> Fan) */}
            <div className="bg-bg-card/80 border border-border-dark rounded-xl p-1.5 flex flex-col gap-1 max-lg:hidden">
              <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted px-2 py-0.5">
                Chuyển đổi góc nhìn:
              </span>
              <div className="grid grid-cols-2 gap-1 text-xs">
                <button
                  onClick={() => loginAs("VTUBER")}
                  className={cn(
                    "py-1 px-2 rounded-lg font-semibold cursor-pointer text-center",
                    user.role === "VTUBER" 
                      ? "bg-cta text-white" 
                      : "text-text-muted hover:text-white"
                  )}
                >
                  VTuber
                </button>
                <button
                  onClick={() => loginAs("FAN")}
                  className={cn(
                    "py-1 px-2 rounded-lg font-semibold cursor-pointer text-center",
                    user.role === "FAN" 
                      ? "bg-primary text-white" 
                      : "text-text-muted hover:text-white"
                  )}
                >
                  Fan
                </button>
              </div>
            </div>
          </div>
        ) : (
          <button
            onClick={() => loginAs("VTUBER")}
            className="w-full py-2.5 rounded-xl font-heading text-xs block-btn-primary cursor-pointer text-center"
          >
            ĐĂNG NHẬP
          </button>
        )}
      </div>
    </aside>
  );
}

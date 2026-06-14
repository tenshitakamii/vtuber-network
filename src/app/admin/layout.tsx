"use client";

import React from "react";
import { useAuth } from "@/providers/AuthProvider";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { Shield, LayoutDashboard, Users, FileText, Package, ShoppingBag, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/users", label: "Người dùng", icon: Users },
  { href: "/admin/posts", label: "Bài viết", icon: FileText },
  { href: "/admin/products", label: "Sản phẩm", icon: Package },
  { href: "/admin/orders", label: "Đơn hàng", icon: ShoppingBag },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  if (loading) return <div className="flex items-center justify-center min-h-screen bg-bg-dark"><div className="w-10 h-10 border-4 border-amber-500 border-t-amber-300 rounded-full animate-spin" /></div>;

  if (!user || user.role !== "ADMIN") {
    if (typeof window !== "undefined") router.push("/");
    return null;
  }

  return (
    <div className="flex min-h-screen bg-bg-dark">
      <aside className="w-56 bg-bg-card/30 border-r border-amber-500/20 flex flex-col p-4 gap-3 shrink-0 sticky top-0 h-screen">
        <div className="flex items-center gap-2 mb-4">
          <Shield className="w-6 h-6 text-amber-400" />
          <span className="font-heading text-sm text-amber-400 uppercase tracking-widest">Admin Panel</span>
        </div>
        <nav className="flex flex-col gap-1.5 flex-1">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href}
              className={cn("flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all",
                pathname === item.href ? "bg-amber-500/15 text-amber-300 border border-amber-500/30" : "text-text-muted hover:text-white hover:bg-bg-card/50"
              )}>
              <item.icon className="w-4 h-4" /> {item.label}
            </Link>
          ))}
        </nav>
        <Link href="/" className="flex items-center gap-2 px-3 py-2.5 text-xs text-text-muted hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4" /> Quay lại VT-NET
        </Link>
      </aside>
      <main className="flex-1 p-6 overflow-y-auto">{children}</main>
    </div>
  );
}

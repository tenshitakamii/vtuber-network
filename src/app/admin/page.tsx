"use client";

import React, { useState, useEffect } from "react";
import { getDashboardStats } from "@/app/actions/admin";
import { Users, FileText, Package, ShoppingBag, Coins, BarChart3 } from "lucide-react";

const CARDS = [
  { key: "users", label: "Tổng người dùng", icon: Users, color: "primary" },
  { key: "vtubers", label: "VTubers", icon: BarChart3, color: "cta" },
  { key: "fans", label: "Fans", icon: Users, color: "secondary" },
  { key: "posts", label: "Bài viết", icon: FileText, color: "green-400" },
  { key: "products", label: "Sản phẩm", icon: Package, color: "amber-400" },
  { key: "orders", label: "Đơn hàng", icon: ShoppingBag, color: "purple-400" },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState<Record<string, number>>({});

  useEffect(() => { getDashboardStats().then(setStats); }, []);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl text-white uppercase tracking-wider">Dashboard</h1>
        <p className="text-sm text-text-muted mt-1">Tổng quan hệ thống VTuber Network</p>
      </div>

      <div className="grid grid-cols-3 gap-4 max-lg:grid-cols-2 max-sm:grid-cols-1">
        {CARDS.map((c) => (
          <div key={c.key} className="p-5 rounded-2xl bg-bg-card/40 border border-border-dark flex items-center gap-4 hover:border-amber-500/30 transition-all">
            <div className={`p-3 rounded-xl bg-${c.color}/15`}><c.icon className={`w-6 h-6 text-${c.color}`} /></div>
            <div className="flex flex-col">
              <span className="text-[10px] text-text-muted font-bold uppercase">{c.label}</span>
              <span className="text-2xl font-bold text-white">{(stats[c.key] || 0).toLocaleString()}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
        <div className="p-5 rounded-2xl bg-bg-card/40 border border-amber-500/20 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-amber-400/15"><Coins className="w-6 h-6 text-amber-400" /></div>
          <div className="flex flex-col">
            <span className="text-[10px] text-text-muted font-bold uppercase">Tổng doanh thu</span>
            <span className="text-xl font-bold text-amber-400">{(stats.totalRevenue || 0).toLocaleString("vi-VN")} ₫</span>
          </div>
        </div>
        <div className="p-5 rounded-2xl bg-bg-card/40 border border-amber-500/20 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-cta/15"><Coins className="w-6 h-6 text-cta" /></div>
          <div className="flex flex-col">
            <span className="text-[10px] text-text-muted font-bold uppercase">Tổng Tips/Donate</span>
            <span className="text-xl font-bold text-cta">{(stats.totalTips || 0).toLocaleString("vi-VN")} ₫</span>
          </div>
        </div>
      </div>
    </div>
  );
}

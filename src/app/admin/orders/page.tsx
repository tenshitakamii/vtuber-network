"use client";

import React, { useState, useEffect } from "react";
import { getAllOrders } from "@/app/actions/admin";
import { cn } from "@/lib/utils";

const STATUS_MAP: Record<string, { label: string; color: string }> = {
  PENDING: { label: "Chờ xử lý", color: "text-amber-400 bg-amber-400/15" },
  PAID: { label: "Đã thanh toán", color: "text-primary bg-primary/15" },
  COMPLETED: { label: "Hoàn tất", color: "text-green-400 bg-green-400/15" },
  CANCELLED: { label: "Đã hủy", color: "text-cta bg-cta/15" },
};

export default function AdminOrdersPage() {
  const [data, setData] = useState<{ orders: Array<{ id: string; totalPrice: unknown; status: string; createdAt: Date; buyer: { username: string; displayName: string }; product: { title: string } }>; total: number; pages: number }>({ orders: [], total: 0, pages: 0 });
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => { getAllOrders(page, statusFilter).then(setData); }, [page, statusFilter]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex justify-between items-center">
        <h1 className="font-heading text-xl text-white uppercase tracking-wider">Quản lý đơn hàng</h1>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="bg-bg-card/50 border border-border-dark rounded-xl px-3 py-2 text-sm text-white focus:outline-none">
          <option value="">Tất cả</option><option value="PENDING">Chờ xử lý</option><option value="COMPLETED">Hoàn tất</option><option value="CANCELLED">Đã hủy</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border-dark">
        <table className="w-full text-sm">
          <thead className="bg-bg-card/40 text-text-muted uppercase text-[10px] tracking-wider">
            <tr><th className="p-3 text-left">Mã ĐH</th><th className="p-3 text-left">Người mua</th><th className="p-3 text-left">Sản phẩm</th><th className="p-3">Tổng</th><th className="p-3">Trạng thái</th><th className="p-3">Ngày</th></tr>
          </thead>
          <tbody className="divide-y divide-border-dark">
            {data.orders.map((o) => {
              const s = STATUS_MAP[o.status] || STATUS_MAP.PENDING;
              return (
                <tr key={o.id} className="hover:bg-bg-card/20">
                  <td className="p-3 text-text-muted text-xs font-mono">{o.id.slice(0, 8)}...</td>
                  <td className="p-3 font-bold text-white">@{o.buyer.username}</td>
                  <td className="p-3 text-text-main max-w-[200px] truncate">{o.product.title}</td>
                  <td className="p-3 text-center font-bold text-cta">{Number(o.totalPrice).toLocaleString("vi-VN")} ₫</td>
                  <td className="p-3 text-center"><span className={cn("text-[10px] px-2 py-0.5 rounded-full font-bold", s.color)}>{s.label}</span></td>
                  <td className="p-3 text-center text-text-muted text-xs">{new Date(o.createdAt).toLocaleDateString("vi-VN")}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-text-muted text-center">Tổng: {data.total} đơn hàng</p>
    </div>
  );
}

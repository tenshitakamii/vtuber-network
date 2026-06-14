"use client";

import React, { useState, useEffect } from "react";
import { getAllProducts, toggleHideProduct } from "@/app/actions/admin";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AdminProductsPage() {
  const [data, setData] = useState<{ products: Array<{ id: string; title: string; price: unknown; category: string; isHidden: boolean; stock: number; createdAt: Date; seller: { username: string; displayName: string } }>; total: number; pages: number }>({ products: [], total: 0, pages: 0 });
  const [page, setPage] = useState(1);

  const load = () => getAllProducts(page).then(setData);
  useEffect(() => { load(); }, [page]);

  return (
    <div className="flex flex-col gap-5">
      <h1 className="font-heading text-xl text-white uppercase tracking-wider">Quản lý sản phẩm</h1>

      <div className="overflow-x-auto rounded-2xl border border-border-dark">
        <table className="w-full text-sm">
          <thead className="bg-bg-card/40 text-text-muted uppercase text-[10px] tracking-wider">
            <tr><th className="p-3 text-left">Sản phẩm</th><th className="p-3">Người bán</th><th className="p-3">Danh mục</th><th className="p-3">Giá</th><th className="p-3">Kho</th><th className="p-3">Hiển thị</th><th className="p-3">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-border-dark">
            {data.products.map((p) => (
              <tr key={p.id} className={cn("hover:bg-bg-card/20", p.isHidden && "opacity-50")}>
                <td className="p-3 font-bold text-white max-w-[200px] truncate">{p.title}</td>
                <td className="p-3 text-text-muted text-center">@{p.seller.username}</td>
                <td className="p-3 text-center"><span className="text-[10px] bg-secondary/15 text-secondary px-2 py-0.5 rounded-full font-bold">{p.category}</span></td>
                <td className="p-3 text-center font-bold text-cta">{Number(p.price).toLocaleString("vi-VN")} ₫</td>
                <td className="p-3 text-center text-text-muted">{p.stock === -1 ? "∞" : p.stock}</td>
                <td className="p-3 text-center">{p.isHidden ? <span className="text-cta text-xs">Ẩn</span> : <span className="text-green-400 text-xs">Hiện</span>}</td>
                <td className="p-3 text-center">
                  <button onClick={async () => { await toggleHideProduct(p.id); load(); }} title={p.isHidden ? "Hiện" : "Ẩn"}
                    className="p-1.5 rounded-lg hover:bg-amber-500/15 text-text-muted hover:text-amber-400 cursor-pointer">
                    {p.isHidden ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-text-muted text-center">Tổng: {data.total} sản phẩm</p>
    </div>
  );
}

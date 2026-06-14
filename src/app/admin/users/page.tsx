"use client";

import React, { useState, useEffect } from "react";
import { getAllUsers, toggleBanUser, adminDeleteUser } from "@/app/actions/admin";
import { Search, Ban, Trash2, Shield } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AdminUsersPage() {
  const [data, setData] = useState<{ users: Array<{ id: string; username: string; displayName: string; email: string; role: string; avatarUrl: string | null; isBanned: boolean; createdAt: Date; _count: { posts: number; followers: number } }>; total: number; pages: number }>({ users: [], total: 0, pages: 0 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");

  const load = () => getAllUsers(page, search, roleFilter).then(setData);
  useEffect(() => { load(); }, [page, roleFilter]);

  const handleBan = async (id: string) => { await toggleBanUser(id); load(); };
  const handleDelete = async (id: string) => { if (confirm("Xác nhận xóa?")) { await adminDeleteUser(id); load(); } };

  return (
    <div className="flex flex-col gap-5">
      <h1 className="font-heading text-xl text-white uppercase tracking-wider">Quản lý người dùng</h1>

      <div className="flex gap-3">
        <form onSubmit={(e) => { e.preventDefault(); load(); }} className="flex-1 relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-text-muted" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm kiếm..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-bg-card/50 border border-border-dark text-sm text-white focus:outline-none focus:border-amber-500" />
        </form>
        <select value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
          className="bg-bg-card/50 border border-border-dark rounded-xl px-3 py-2 text-sm text-white focus:outline-none">
          <option value="">Tất cả</option><option value="VTUBER">VTuber</option><option value="FAN">Fan</option><option value="ADMIN">Admin</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border-dark">
        <table className="w-full text-sm">
          <thead className="bg-bg-card/40 text-text-muted uppercase text-[10px] tracking-wider">
            <tr><th className="p-3 text-left">User</th><th className="p-3 text-left">Email</th><th className="p-3">Role</th><th className="p-3">Posts</th><th className="p-3">Followers</th><th className="p-3">Trạng thái</th><th className="p-3">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-border-dark">
            {data.users.map((u) => (
              <tr key={u.id} className={cn("hover:bg-bg-card/20", u.isBanned && "opacity-50")}>
                <td className="p-3 flex items-center gap-2.5">
                  <img src={u.avatarUrl || ""} alt="" className="w-8 h-8 rounded-full border border-border-dark" />
                  <div className="flex flex-col"><span className="font-bold text-white">{u.displayName}</span><span className="text-[10px] text-text-muted">@{u.username}</span></div>
                </td>
                <td className="p-3 text-text-muted">{u.email}</td>
                <td className="p-3 text-center">
                  <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full", u.role === "ADMIN" ? "bg-amber-500/20 text-amber-400" : u.role === "VTUBER" ? "bg-cta/20 text-cta" : "bg-primary/20 text-primary")}>{u.role}</span>
                </td>
                <td className="p-3 text-center text-text-muted">{u._count.posts}</td>
                <td className="p-3 text-center text-text-muted">{u._count.followers}</td>
                <td className="p-3 text-center">{u.isBanned ? <span className="text-cta text-xs font-bold">Bị khóa</span> : <span className="text-green-400 text-xs">Hoạt động</span>}</td>
                <td className="p-3">
                  {u.role !== "ADMIN" && (
                    <div className="flex gap-1.5 justify-center">
                      <button onClick={() => handleBan(u.id)} title={u.isBanned ? "Mở khóa" : "Khóa"} className="p-1.5 rounded-lg hover:bg-amber-500/15 text-text-muted hover:text-amber-400 cursor-pointer"><Ban className="w-4 h-4" /></button>
                      <button onClick={() => handleDelete(u.id)} title="Xóa" className="p-1.5 rounded-lg hover:bg-cta/15 text-text-muted hover:text-cta cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data.pages > 1 && (
        <div className="flex gap-2 justify-center">
          {Array.from({ length: data.pages }, (_, i) => (
            <button key={i} onClick={() => setPage(i + 1)}
              className={cn("px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer", page === i + 1 ? "bg-amber-500 text-black" : "bg-bg-card/50 text-text-muted hover:text-white border border-border-dark")}>
              {i + 1}
            </button>
          ))}
        </div>
      )}

      <p className="text-xs text-text-muted text-center">Tổng: {data.total} người dùng</p>
    </div>
  );
}

"use client";

import React, { useState, useEffect } from "react";
import { getAllPosts, adminDeletePost } from "@/app/actions/admin";
import { Search, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AdminPostsPage() {
  const [data, setData] = useState<{ posts: Array<{ id: string; content: string; createdAt: Date; user: { username: string; displayName: string; role: string } }>; total: number; pages: number }>({ posts: [], total: 0, pages: 0 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const load = () => getAllPosts(page, search).then(setData);
  useEffect(() => { load(); }, [page]);

  return (
    <div className="flex flex-col gap-5">
      <h1 className="font-heading text-xl text-white uppercase tracking-wider">Quản lý bài viết</h1>

      <form onSubmit={(e) => { e.preventDefault(); load(); }} className="relative max-w-sm">
        <Search className="w-4 h-4 absolute left-3 top-3 text-text-muted" />
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm theo nội dung..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-bg-card/50 border border-border-dark text-sm text-white focus:outline-none focus:border-amber-500" />
      </form>

      <div className="flex flex-col gap-3">
        {data.posts.map((p) => (
          <div key={p.id} className="p-4 rounded-xl bg-bg-card/30 border border-border-dark flex justify-between items-start gap-3">
            <div className="flex-1 flex flex-col gap-1.5 min-w-0">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-bold text-white">@{p.user.username}</span>
                <span className={cn("text-[10px] px-1.5 py-0.5 rounded-full font-bold", p.user.role === "VTUBER" ? "bg-cta/15 text-cta" : "bg-primary/15 text-primary")}>{p.user.role}</span>
                <span className="text-text-muted">{new Date(p.createdAt).toLocaleDateString("vi-VN")}</span>
              </div>
              <p className="text-sm text-text-main line-clamp-2">{p.content}</p>
            </div>
            <button onClick={async () => { if (confirm("Xóa bài viết?")) { await adminDeletePost(p.id); load(); } }}
              className="p-2 rounded-lg hover:bg-cta/15 text-text-muted hover:text-cta cursor-pointer shrink-0"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
      </div>

      {data.pages > 1 && (
        <div className="flex gap-2 justify-center">
          {Array.from({ length: data.pages }, (_, i) => (
            <button key={i} onClick={() => setPage(i + 1)}
              className={cn("px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer", page === i + 1 ? "bg-amber-500 text-black" : "bg-bg-card/50 text-text-muted border border-border-dark")}>
              {i + 1}
            </button>
          ))}
        </div>
      )}
      <p className="text-xs text-text-muted text-center">Tổng: {data.total} bài viết</p>
    </div>
  );
}

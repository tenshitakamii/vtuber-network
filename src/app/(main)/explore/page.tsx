"use client";

import React, { useState } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { searchUsers, searchPosts } from "@/app/actions/search";
import PostCard, { PostType } from "@/components/layout/PostCard";
import { toggleLike, toggleBookmark, repost, sendTip } from "@/app/actions/social";
import { Search, Users, FileText } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function ExplorePage() {
  const { user } = useAuth();
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"users" | "posts">("users");
  const [users, setUsers] = useState<Array<{ id: string; username: string; displayName: string; avatarUrl: string | null; role: string; streamStatus: string }>>([]);
  const [posts, setPosts] = useState<PostType[]>([]);

  const handleSearch = async () => {
    if (!query.trim()) return;
    if (tab === "users") setUsers(await searchUsers(query));
    else setPosts(await searchPosts(query));
  };

  return (
    <>
      <header className="sticky top-0 z-45 glass-panel border-b border-border-dark px-4 py-3.5 backdrop-blur">
        <h2 className="font-heading text-lg tracking-wider text-white uppercase">Khám phá</h2>
      </header>

      <div className="p-4 flex flex-col gap-4">
        <form onSubmit={(e) => { e.preventDefault(); handleSearch(); }} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-5 h-5 absolute left-3 top-3 text-text-muted" />
            <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm kiếm VTuber, bài viết..."
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-bg-card/50 border border-border-dark text-sm text-white focus:outline-none focus:border-primary" />
          </div>
          <button type="submit" className="px-5 py-3 rounded-xl block-btn-primary font-heading text-xs uppercase cursor-pointer">Tìm</button>
        </form>

        <div className="flex gap-2">
          {[{ id: "users" as const, label: "Người dùng", icon: Users }, { id: "posts" as const, label: "Bài viết", icon: FileText }].map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={cn("flex-1 py-2.5 rounded-xl text-xs font-semibold cursor-pointer flex items-center justify-center gap-1.5 border",
                tab === t.id ? "border-primary bg-primary/15 text-white" : "border-border-dark text-text-muted hover:text-white"
              )}>
              <t.icon className="w-4 h-4" /> {t.label}
            </button>
          ))}
        </div>

        {tab === "users" && (
          <div className="flex flex-col gap-2">
            {users.map((u) => (
              <Link key={u.id} href={`/profile/${u.username}`} className="flex items-center gap-3 p-3 rounded-xl bg-bg-card/30 border border-border-dark hover:border-primary/50 transition-all">
                <img src={u.avatarUrl || ""} alt="" className="w-10 h-10 rounded-full border border-border-dark" />
                <div className="flex flex-col">
                  <span className="font-bold text-sm text-white">{u.displayName}</span>
                  <span className="text-xs text-text-muted">@{u.username}</span>
                </div>
                {u.role === "VTUBER" && <span className="ml-auto text-[10px] bg-cta/15 text-cta border border-cta/30 px-2 py-0.5 rounded-full font-bold">VTuber</span>}
              </Link>
            ))}
            {users.length === 0 && query && <div className="py-8 text-center text-text-muted text-sm">Không tìm thấy người dùng.</div>}
          </div>
        )}

        {tab === "posts" && (
          <div className="flex flex-col divide-y divide-border-dark">
            {posts.map((p) => (
              <PostCard key={p.id} post={p}
                onLike={(id) => toggleLike(id, user?.id || "")} onRepost={(id) => repost(id, user?.id || "")}
                onBookmark={(id) => toggleBookmark(id, user?.id || "")} onTip={(id, amt, msg) => sendTip(id, user?.id || "", "", amt, msg)} />
            ))}
            {posts.length === 0 && query && <div className="py-8 text-center text-text-muted text-sm">Không tìm thấy bài viết.</div>}
          </div>
        )}
      </div>
    </>
  );
}

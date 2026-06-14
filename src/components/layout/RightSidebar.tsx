"use client";

import React, { useState, useEffect } from "react";
import { Search, Flame, Tv, ShoppingBag, ArrowUpRight } from "lucide-react";
import { getLiveVTubers, getTrendingHashtags, getFeaturedProducts, searchUsers } from "@/app/actions/search";
import Link from "next/link";

export default function RightSidebar() {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Array<{ id: string; username: string; displayName: string; avatarUrl: string | null; role: string }>>([]);
  const [liveStreams, setLiveStreams] = useState<Array<{ id: string; username: string; displayName: string; avatarUrl: string | null; streamUrl: string | null }>>([]);
  const [hashtags, setHashtags] = useState<Array<{ name: string; count: number }>>([]);
  const [products, setProducts] = useState<Array<{ id: string; title: string; price: string; seller: string; image: string }>>([]);

  useEffect(() => {
    getLiveVTubers().then(setLiveStreams);
    getTrendingHashtags().then(setHashtags);
    getFeaturedProducts().then(setProducts);
  }, []);

  useEffect(() => {
    if (searchQuery.trim().length >= 2) {
      searchUsers(searchQuery, 5).then(setSearchResults);
    } else {
      setSearchResults([]);
    }
  }, [searchQuery]);

  return (
    <aside className="w-[350px] p-4 flex flex-col gap-6 border-l border-border-dark max-xl:hidden h-screen overflow-y-auto sticky top-0">
      {/* Search */}
      <div className="relative group">
        <Search className="w-5 h-5 absolute left-3 top-3.5 text-text-muted group-focus-within:text-primary transition-colors" />
        <input type="text" placeholder="Tìm kiếm VTuber..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-11 pr-4 py-3 rounded-xl bg-bg-card/50 border border-border-dark text-sm text-white focus:outline-none focus:border-primary focus:bg-bg-card transition-all" />
        {searchResults.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-bg-card border border-border-dark rounded-xl shadow-lg z-50 flex flex-col overflow-hidden">
            {searchResults.map((u) => (
              <Link key={u.id} href={`/profile/${u.username}`} onClick={() => setSearchQuery("")}
                className="flex items-center gap-3 px-3 py-2.5 hover:bg-primary/10 transition-colors">
                <img src={u.avatarUrl || ""} alt="" className="w-8 h-8 rounded-full border border-border-dark" />
                <div className="flex flex-col">
                  <span className="font-bold text-xs text-white">{u.displayName}</span>
                  <span className="text-[10px] text-text-muted">@{u.username}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Live Streams */}
      <div className="bg-bg-card/30 border border-border-dark rounded-2xl p-4 flex flex-col gap-4">
        <div className="flex items-center gap-2 border-b border-border-dark pb-2">
          <Tv className="w-5 h-5 text-cta animate-pulse" />
          <h3 className="font-heading text-sm text-white tracking-wider">ĐANG STREAM LIVE</h3>
        </div>
        <div className="flex flex-col gap-3">
          {liveStreams.length > 0 ? liveStreams.map((s) => (
            <Link key={s.id} href={`/profile/${s.username}`}
              className="flex items-center gap-3 p-2 rounded-xl bg-bg-card/40 border border-border-dark/30 hover:border-cta/50 transition-all cursor-pointer group">
              <div className="relative">
                <img src={s.avatarUrl || ""} alt="" className="w-10 h-10 rounded-full border border-cta/50 bg-bg-card" />
                <span className="absolute -bottom-1 -right-1 bg-cta text-white text-[8px] font-bold px-1 py-0.5 rounded live-indicator">LIVE</span>
              </div>
              <span className="font-bold text-white text-xs group-hover:text-cta">{s.displayName}</span>
            </Link>
          )) : (
            <p className="text-xs text-text-muted">Chưa có ai đang live.</p>
          )}
        </div>
      </div>

      {/* Trending */}
      {hashtags.length > 0 && (
        <div className="bg-bg-card/30 border border-border-dark rounded-2xl p-4 flex flex-col gap-4">
          <div className="flex items-center gap-2 border-b border-border-dark pb-2">
            <Flame className="w-5 h-5 text-secondary" />
            <h3 className="font-heading text-sm text-white tracking-wider">XU HƯỚNG</h3>
          </div>
          <div className="flex flex-col gap-3">
            {hashtags.map((h) => (
              <div key={h.name} className="flex justify-between items-center cursor-pointer group">
                <div className="flex flex-col">
                  <span className="font-bold text-sm text-white group-hover:text-secondary transition-colors">#{h.name}</span>
                  <span className="text-xs text-text-muted">{h.count} bài viết</span>
                </div>
                <ArrowUpRight className="w-4 h-4 text-text-muted group-hover:text-white" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Featured Products */}
      {products.length > 0 && (
        <div className="bg-bg-card/30 border border-border-dark rounded-2xl p-4 flex flex-col gap-4">
          <div className="flex items-center gap-2 border-b border-border-dark pb-2">
            <ShoppingBag className="w-5 h-5 text-primary" />
            <h3 className="font-heading text-sm text-white tracking-wider">CHỢ NỔI BẬT</h3>
          </div>
          <div className="flex flex-col gap-3">
            {products.map((p) => (
              <Link key={p.id} href="/marketplace"
                className="flex gap-3 p-2.5 rounded-xl bg-bg-card/40 border border-border-dark/30 hover:border-primary/50 transition-all cursor-pointer group">
                <img src={p.image} alt="" className="w-12 h-12 rounded-lg object-cover bg-bg-card" />
                <div className="flex flex-col justify-between leading-tight overflow-hidden">
                  <span className="font-semibold text-xs text-white truncate group-hover:text-primary">{p.title}</span>
                  <span className="text-[10px] text-text-muted">@{p.seller}</span>
                  <span className="text-xs text-cta font-bold mt-0.5">{p.price}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}

"use client";

import React, { useState } from "react";
import { Search, Flame, Tv, ShoppingBag, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface RightSidebarProps {
  onSelectProduct: (productId: string) => void;
  onSelectHashtag: (hashtag: string) => void;
}

export default function RightSidebar({ onSelectProduct, onSelectHashtag }: RightSidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const trendingHashtags = [
    { name: "#VTuberVN", postsCount: "12.5k bài viết", trend: "Hot" },
    { name: "#CommissionOpen", postsCount: "8.2k bài viết", trend: "Dịch vụ" },
    { name: "#Live2DRigging", postsCount: "5.4k bài viết" },
    { name: "#VTuberModelShowcase", postsCount: "3.1k bài viết" },
  ];

  const liveStreams = [
    {
      id: "live-1",
      name: "Kobo Kanael 🌧️",
      viewers: "15.4K",
      title: "Chơi Valorant với viewer!!!",
      avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=kobo",
    },
    {
      id: "live-2",
      name: "Mori Calliope 💀",
      viewers: "22.1K",
      title: "MUSIC STREAM - NEW ALBUM SHINKAI",
      avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=calliope",
    },
  ];

  const featuredProducts = [
    {
      id: "prod-1",
      title: "Live2D Model Rigging Chuyên Nghiệp",
      price: "1,200,000 ₫",
      seller: "RigArt_Studio",
      image: "https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?w=100&auto=format&fit=crop&q=80",
    },
    {
      id: "prod-2",
      title: "Stream Overlay Retro Cyberpunk (Animated)",
      price: "150,000 ₫",
      seller: "Kuro_design",
      image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop&q=80",
    },
  ];

  return (
    <aside className="w-[350px] p-4 flex flex-col gap-6 border-l border-border-dark max-xl:hidden h-screen overflow-y-auto sticky top-0">
      {/* Search Bar */}
      <div className="relative group">
        <Search className="w-5 h-5 absolute left-3 top-3.5 text-text-muted group-focus-within:text-primary transition-colors" />
        <input
          type="text"
          placeholder="Tìm kiếm VTuber, mô hình, stream..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-11 pr-4 py-3 rounded-xl bg-bg-card/50 border border-border-dark text-sm text-white focus:outline-none focus:border-primary focus:bg-bg-card transition-all"
        />
      </div>

      {/* Live Stream Panel */}
      <div className="bg-bg-card/30 border border-border-dark rounded-2xl p-4 flex flex-col gap-4">
        <div className="flex items-center gap-2 border-b border-border-dark pb-2">
          <Tv className="w-5 h-5 text-cta animate-pulse" />
          <h3 className="font-heading text-sm text-white tracking-wider">ĐANG STREAM LIVE</h3>
        </div>
        <div className="flex flex-col gap-3">
          {liveStreams.map((stream) => (
            <div
              key={stream.id}
              className="flex items-center justify-between p-2 rounded-xl bg-bg-card/40 border border-border-dark/30 hover:border-cta/50 transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <img
                    src={stream.avatar}
                    alt={stream.name}
                    className="w-10 h-10 rounded-full border border-cta/50 bg-bg-card"
                  />
                  <span className="absolute -bottom-1 -right-1 bg-cta text-white text-[8px] font-bold px-1 py-0.5 rounded live-indicator">
                    LIVE
                  </span>
                </div>
                <div className="flex flex-col leading-tight">
                  <span className="font-bold text-white text-xs group-hover:text-cta transition-colors">
                    {stream.name}
                  </span>
                  <span className="text-[10px] text-text-muted truncate max-w-[150px]">
                    {stream.title}
                  </span>
                </div>
              </div>
              <div className="flex flex-col items-end text-[10px]">
                <span className="text-cta font-bold">{stream.viewers}</span>
                <span className="text-text-muted">views</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Trending Hashtags */}
      <div className="bg-bg-card/30 border border-border-dark rounded-2xl p-4 flex flex-col gap-4">
        <div className="flex items-center gap-2 border-b border-border-dark pb-2">
          <Flame className="w-5 h-5 text-secondary" />
          <h3 className="font-heading text-sm text-white tracking-wider">XU HƯỚNG VTUBER</h3>
        </div>
        <div className="flex flex-col gap-4">
          {trendingHashtags.map((hashtag) => (
            <div
              key={hashtag.name}
              onClick={() => onSelectHashtag(hashtag.name)}
              className="flex justify-between items-center cursor-pointer group"
            >
              <div className="flex flex-col">
                <span className="font-bold text-sm text-white group-hover:text-secondary transition-colors">
                  {hashtag.name}
                </span>
                <span className="text-xs text-text-muted">{hashtag.postsCount}</span>
              </div>
              {hashtag.trend ? (
                <span className="bg-cta/15 border border-cta/30 text-cta text-[10px] font-bold px-2 py-0.5 rounded">
                  {hashtag.trend}
                </span>
              ) : (
                <ArrowUpRight className="w-4 h-4 text-text-muted group-hover:text-white transition-colors" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Featured Marketplace Items */}
      <div className="bg-bg-card/30 border border-border-dark rounded-2xl p-4 flex flex-col gap-4">
        <div className="flex items-center gap-2 border-b border-border-dark pb-2">
          <ShoppingBag className="w-5 h-5 text-primary" />
          <h3 className="font-heading text-sm text-white tracking-wider">CHỢ MẪU NỔI BẬT</h3>
        </div>
        <div className="flex flex-col gap-3">
          {featuredProducts.map((product) => (
            <div
              key={product.id}
              onClick={() => onSelectProduct(product.id)}
              className="flex gap-3 p-2.5 rounded-xl bg-bg-card/40 border border-border-dark/30 hover:border-primary/50 transition-all cursor-pointer group"
            >
              <img
                src={product.image}
                alt={product.title}
                className="w-12 h-12 rounded-lg object-cover bg-bg-card"
              />
              <div className="flex flex-col justify-between leading-tight overflow-hidden">
                <span className="font-semibold text-xs text-white truncate group-hover:text-primary transition-colors">
                  {product.title}
                </span>
                <span className="text-[10px] text-text-muted">
                  Bán bởi @{product.seller}
                </span>
                <span className="text-xs text-cta font-bold mt-1">
                  {product.price}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}

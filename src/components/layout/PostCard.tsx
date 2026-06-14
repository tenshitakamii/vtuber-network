"use client";

import React, { useState } from "react";
import { useAuth, UserRole } from "@/providers/AuthProvider";
import { 
  Heart, 
  Repeat2, 
  MessageSquare, 
  Bookmark, 
  Share2, 
  DollarSign, 
  CheckCircle2, 
  Sparkles,
  Award
} from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

export interface PostType {
  id: string;
  user: {
    displayName: string;
    username: string;
    avatarUrl: string;
    role: UserRole;
    streamStatus?: "LIVE" | "OFFLINE" | "SCHEDULED";
  };
  content: string;
  mediaUrl?: string;
  likesCount: number;
  repostsCount: number;
  repliesCount: number;
  isLiked?: boolean;
  isBookmarked?: boolean;
  createdAt: string;
}

interface PostCardProps {
  post: PostType;
  onLike: (id: string) => void;
  onRepost: (id: string) => void;
  onBookmark: (id: string) => void;
  onTip: (id: string, amount: number, message: string) => void;
}

export default function PostCard({ post, onLike, onRepost, onBookmark, onTip }: PostCardProps) {
  const { user } = useAuth();
  const [showTipModal, setShowTipModal] = useState(false);
  const [tipAmount, setTipAmount] = useState(50000); // Default tip 50k VND
  const [tipMessage, setTipMessage] = useState("");

  const formatTime = (timeStr: string) => {
    return timeStr; // Return mock formatted string
  };

  const handleTipSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onTip(post.id, tipAmount, tipMessage);
    setShowTipModal(false);
    setTipMessage("");
  };

  const renderContent = (text: string) => {
    const parts = text.split(/(\s+)/);
    return parts.map((part, index) => {
      if (part.startsWith("#")) {
        return (
          <span key={index} className="text-secondary font-semibold hover:underline cursor-pointer">
            {part}
          </span>
        );
      }
      if (part.startsWith("@")) {
        return (
          <span key={index} className="text-primary font-semibold hover:underline cursor-pointer">
            {part}
          </span>
        );
      }
      return part;
    });
  };

  return (
    <article className="border-b border-border-dark p-4 flex gap-3 hover:bg-bg-card/20 transition-all duration-200 relative">
      {/* Left Avatar & Live indicator */}
      <div className="flex flex-col items-center shrink-0">
        <div className="relative">
          <img
            src={post.user.avatarUrl}
            alt={post.user.displayName}
            className={cn(
              "w-11 h-11 rounded-full bg-bg-card border-2",
              post.user.role === "VTUBER" ? "border-cta" : "border-primary"
            )}
          />
          {post.user.role === "VTUBER" && post.user.streamStatus === "LIVE" && (
            <span className="absolute -bottom-1 -right-1 bg-cta text-white text-[8px] font-bold px-1 py-0.2 rounded live-indicator">
              LIVE
            </span>
          )}
        </div>
      </div>

      {/* Right Content Column */}
      <div className="flex-1 flex flex-col gap-2 min-w-0">
        {/* Profile Header */}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-bold text-white hover:underline cursor-pointer flex items-center gap-1">
              {post.user.displayName}
              {post.user.role === "VTUBER" && (
                <span title="VTuber đã xác minh">
                  <CheckCircle2 className="w-4 h-4 text-cta fill-cta/10" />
                </span>
              )}
            </span>
            <span className="text-text-muted">@{post.user.username}</span>
            <span className="text-text-muted/60">•</span>
            <span className="text-text-muted/80 text-xs">{formatTime(post.createdAt)}</span>
          </div>

          {/* Quick VTuber Tag */}
          {post.user.role === "VTUBER" && (
            <span className="text-[10px] bg-cta/15 text-cta border border-cta/30 font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
              <Sparkles className="w-2.5 h-2.5" />
              VTuber
            </span>
          )}
        </div>

        {/* Post text content */}
        <Link href={`/post/${post.id}`} className="hover:no-underline">
          <p className="text-text-main text-sm leading-relaxed break-words whitespace-pre-wrap">
            {renderContent(post.content)}
          </p>
        </Link>

        {/* Media rendering (images/gifs) */}
        {post.mediaUrl && (
          <div className="mt-2 rounded-2xl overflow-hidden border border-border-dark bg-bg-card max-h-[350px]">
            <img
              src={post.mediaUrl}
              alt="Ảnh bài viết"
              className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300 cursor-zoom-in"
            />
          </div>
        )}

        {/* Interactive Stats and Button row */}
        <div className="flex justify-between items-center text-text-muted mt-3 max-w-md text-xs">
          {/* Replies */}
          <button className="flex items-center gap-1.5 hover:text-primary transition-colors cursor-pointer group">
            <div className="p-2 rounded-full group-hover:bg-primary/10">
              <MessageSquare className="w-4 h-4" />
            </div>
            <span>{post.repliesCount}</span>
          </button>

          {/* Reposts */}
          <button 
            onClick={() => onRepost(post.id)}
            className="flex items-center gap-1.5 hover:text-green-400 transition-colors cursor-pointer group"
          >
            <div className="p-2 rounded-full group-hover:bg-green-400/10">
              <Repeat2 className="w-4 h-4" />
            </div>
            <span>{post.repostsCount}</span>
          </button>

          {/* Likes */}
          <button 
            onClick={() => onLike(post.id)}
            className={cn(
              "flex items-center gap-1.5 transition-colors cursor-pointer group",
              post.isLiked ? "text-cta" : "hover:text-cta"
            )}
          >
            <div className={cn("p-2 rounded-full", post.isLiked ? "bg-cta/10" : "group-hover:bg-cta/10")}>
              <Heart className={cn("w-4 h-4", post.isLiked && "fill-cta")} />
            </div>
            <span>{post.likesCount}</span>
          </button>

          {/* Bookmarks */}
          <button 
            onClick={() => onBookmark(post.id)}
            className={cn(
              "flex items-center gap-1.5 transition-colors cursor-pointer group",
              post.isBookmarked ? "text-secondary" : "hover:text-secondary"
            )}
          >
            <div className={cn("p-2 rounded-full", post.isBookmarked ? "bg-secondary/10" : "group-hover:bg-secondary/10")}>
              <Bookmark className={cn("w-4 h-4", post.isBookmarked && "fill-secondary")} />
            </div>
          </button>

          {/* Tipping (Only for VTuber posts) */}
          {post.user.role === "VTUBER" && (
            <button 
              onClick={() => setShowTipModal(true)}
              className="flex items-center gap-1 text-cta font-semibold hover:text-white border border-cta/30 hover:bg-cta px-3 py-1.5 rounded-full transition-all cursor-pointer"
            >
              <DollarSign className="w-3.5 h-3.5" />
              <span>Donate</span>
            </button>
          )}
        </div>
      </div>

      {/* Donate/Tip Modal */}
      {showTipModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="bg-bg-card border-2 border-border-dark p-6 rounded-2xl max-w-sm w-full relative block-border shadow-none">
            <h4 className="font-heading text-lg text-white mb-2 flex items-center gap-2">
              <Award className="w-5 h-5 text-cta animate-bounce" />
              ỦNG HỘ VTUBER
            </h4>
            <p className="text-xs text-text-muted mb-4">
              Gửi một khoản donate nhỏ để tiếp thêm động lực cho <span className="text-white font-bold">@{post.user.username}</span>!
            </p>

            <form onSubmit={handleTipSubmit} className="flex flex-col gap-4">
              {/* Tip options */}
              <div className="grid grid-cols-3 gap-2">
                {[20000, 50000, 100000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setTipAmount(amt)}
                    className={cn(
                      "py-2 rounded-xl border font-semibold text-xs cursor-pointer text-center",
                      tipAmount === amt 
                        ? "border-cta bg-cta/15 text-white" 
                        : "border-border-dark bg-bg-dark/50 text-text-muted hover:text-white"
                    )}
                  >
                    {amt.toLocaleString()} ₫
                  </button>
                ))}
              </div>

              {/* Custom Input */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase font-bold text-text-muted">Nhập số tiền tự chọn (VND)</label>
                <input
                  type="number"
                  min="5000"
                  step="1000"
                  value={tipAmount}
                  onChange={(e) => setTipAmount(Number(e.target.value))}
                  className="bg-bg-dark border border-border-dark rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cta text-sm"
                />
              </div>

              {/* Message */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase font-bold text-text-muted">Lời nhắn gửi đến VTuber (tùy chọn)</label>
                <textarea
                  placeholder="Lời nhắn dễ thương của bạn..."
                  value={tipMessage}
                  onChange={(e) => setTipMessage(e.target.value)}
                  rows={2}
                  className="bg-bg-dark border border-border-dark rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cta text-xs resize-none"
                />
              </div>

              {/* Action buttons */}
              <div className="flex gap-2 justify-end mt-2">
                <button
                  type="button"
                  onClick={() => setShowTipModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-text-muted hover:text-white cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl font-heading text-xs uppercase block-btn-cta cursor-pointer"
                >
                  XÁC NHẬN DONATE
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </article>
  );
}

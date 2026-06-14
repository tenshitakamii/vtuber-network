"use client";

import React, { useState } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { Image, Video, Sparkles, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface NewPostInputProps {
  onAddPost: (content: string, mediaUrl?: string) => void;
  placeholderText?: string;
}

export default function NewPostInput({ onAddPost, placeholderText }: NewPostInputProps) {
  const { user } = useAuth();
  const [content, setContent] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [showMediaInput, setShowMediaInput] = useState(false);

  const charLimit = 280;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    onAddPost(content, mediaUrl.trim() || undefined);
    setContent("");
    setMediaUrl("");
    setShowMediaInput(false);
  };

  if (!user) return null;

  return (
    <div className="border-b border-border-dark p-4 flex gap-3">
      {/* Left Avatar */}
      <img
        src={user.avatarUrl}
        alt={user.displayName}
        className={cn(
          "w-11 h-11 rounded-full bg-bg-card border-2 shrink-0",
          user.role === "VTUBER" ? "border-cta" : "border-primary"
        )}
      />

      {/* Right Content */}
      <form onSubmit={handleSubmit} className="flex-1 flex flex-col gap-3">
        <textarea
          placeholder={placeholderText || (user.role === "VTUBER" ? "Hôm nay bạn có lịch stream không?..." : "Chia sẻ cảm nghĩ về VTuber của bạn...")}
          value={content}
          onChange={(e) => setContent(e.target.value.slice(0, charLimit))}
          rows={3}
          className="w-full bg-transparent border-none text-white text-base resize-none focus:outline-none placeholder:text-text-muted"
        />

        {/* Media URL Input Panel */}
        {showMediaInput && (
          <div className="flex flex-col gap-1.5 p-3 rounded-xl bg-bg-card/30 border border-border-dark animate-in fade-in slide-in-from-top-2 duration-150">
            <span className="text-xs text-text-muted flex items-center gap-1 font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-secondary" />
              Thêm link ảnh minh họa / Transparent PNG (định dạng URL):
            </span>
            <input
              type="url"
              placeholder="https://example.com/anime-art.jpg"
              value={mediaUrl}
              onChange={(e) => setMediaUrl(e.target.value)}
              className="w-full bg-bg-card border border-border-dark rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-primary"
            />
          </div>
        )}

        {/* Actions & Submit Row */}
        <div className="flex justify-between items-center border-t border-border-dark/40 pt-3">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setShowMediaInput(!showMediaInput)}
              className="p-2 text-primary hover:bg-primary/10 rounded-full cursor-pointer transition-colors"
              title="Thêm hình ảnh"
            >
              <Image className="w-5 h-5 text-secondary" />
            </button>
            <button
              type="button"
              className="p-2 text-primary hover:bg-primary/10 rounded-full cursor-pointer transition-colors"
              title="Thêm video"
            >
              <Video className="w-5 h-5 text-text-muted opacity-50" />
            </button>
          </div>

          <div className="flex items-center gap-3">
            {/* Character indicator */}
            <span className={cn(
              "text-xs font-semibold",
              content.length >= charLimit - 20 ? "text-cta" : "text-text-muted"
            )}>
              {content.length}/{charLimit}
            </span>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={!content.trim()}
              className="px-5 py-2.5 rounded-full font-heading text-xs uppercase block-btn-primary disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
            >
              Đăng bài
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

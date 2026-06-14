"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/providers/AuthProvider";
import NewPostInput from "@/components/layout/NewPostInput";
import PostCard, { PostType } from "@/components/layout/PostCard";
import { Tv } from "lucide-react";
import { cn } from "@/lib/utils";
import { getPosts, createPost, toggleLike, toggleBookmark, repost, sendTip } from "@/app/actions/social";

export default function HomeFeed() {
  const { user } = useAuth();
  const [feedTab, setFeedTab] = useState("for-you");
  const [posts, setPosts] = useState<PostType[]>([]);

  useEffect(() => {
    if (!user) return;
    getPosts(user.id).then(setPosts).catch(() => {});
  }, [user]);

  const reload = async () => { if (user) setPosts(await getPosts(user.id)); };

  const handleAddPost = async (content: string, mediaUrl?: string) => {
    if (!user) return;
    const res = await createPost(user.id, content, mediaUrl);
    if (res.success) await reload();
  };

  const handleLike = async (id: string) => { if (!user) return; await toggleLike(id, user.id); await reload(); };
  const handleRepost = async (id: string) => { if (!user) return; await repost(id, user.id); await reload(); };
  const handleBookmark = async (id: string) => { if (!user) return; await toggleBookmark(id, user.id); await reload(); };
  const handleTip = async (id: string, amount: number, message: string) => {
    if (!user) return;
    const target = posts.find((p) => p.id === id);
    if (!target) return;
    const res = await sendTip(id, user.id, "vtuber-1", amount, message);
    if (res.success) alert(`Donate ${amount.toLocaleString()} ₫ thành công!`);
  };

  return (
    <>
      <header className="sticky top-0 z-45 glass-panel border-b border-border-dark px-4 py-3.5 backdrop-blur">
        <h2 className="font-heading text-lg tracking-wider text-white uppercase">Bảng tin</h2>
        <span className="text-[10px] text-text-muted font-bold">Khám phá thế giới VTuber</span>
      </header>

      <div className="flex border-b border-border-dark bg-bg-card/20 text-sm font-semibold">
        {[
          { id: "for-you", label: "Dành cho bạn", color: "primary" },
          { id: "live", label: "Đang Live", color: "cta", dot: true },
        ].map((tab) => (
          <button key={tab.id} onClick={() => setFeedTab(tab.id)}
            className={cn("flex-1 py-3 text-center border-b-2 cursor-pointer transition-colors flex items-center justify-center gap-1.5",
              feedTab === tab.id ? `border-${tab.color} text-white font-bold bg-${tab.color}/5` : "border-transparent text-text-muted hover:text-white"
            )}>
            {tab.dot && <span className="w-2.5 h-2.5 rounded-full bg-cta animate-ping" />}
            {tab.label}
          </button>
        ))}
      </div>

      <NewPostInput onAddPost={handleAddPost} />

      <div className="flex flex-col flex-1 divide-y divide-border-dark">
        {posts
          .filter((p) => feedTab === "live" ? p.user.streamStatus === "LIVE" : true)
          .map((post) => (
            <PostCard key={post.id} post={post} onLike={handleLike} onRepost={handleRepost} onBookmark={handleBookmark} onTip={handleTip} />
          ))}
        {posts.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-text-muted">
            <Tv className="w-10 h-10 mb-2 opacity-30 text-cta" />
            <p className="text-sm">Chưa có bài viết nào.</p>
          </div>
        )}
      </div>
    </>
  );
}

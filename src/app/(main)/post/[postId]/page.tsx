"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { useParams } from "next/navigation";
import { getPostWithReplies, createReply } from "@/app/actions/replies";
import { toggleLike, toggleBookmark, repost, sendTip } from "@/app/actions/social";
import PostCard, { PostType } from "@/components/layout/PostCard";
import { ArrowLeft, Send } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function PostDetailPage() {
  const { user } = useAuth();
  const params = useParams();
  const postId = params.postId as string;
  const [post, setPost] = useState<(PostType & { replies: PostType[] }) | null>(null);
  const [replyText, setReplyText] = useState("");

  const load = async () => {
    const data = await getPostWithReplies(postId, user?.id);
    if (data) setPost(data as PostType & { replies: PostType[] });
  };

  useEffect(() => { load(); }, [postId, user]);

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !user) return;
    await createReply(postId, user.id, replyText);
    setReplyText("");
    await load();
  };

  if (!post) return <div className="py-16 text-center text-text-muted">Đang tải...</div>;

  return (
    <>
      <header className="sticky top-0 z-45 glass-panel border-b border-border-dark px-4 py-3.5 backdrop-blur flex items-center gap-3">
        <Link href="/" className="p-1.5 hover:bg-bg-card/50 rounded-full"><ArrowLeft className="w-5 h-5 text-white" /></Link>
        <h2 className="font-heading text-lg tracking-wider text-white uppercase">Bài viết</h2>
      </header>

      <PostCard post={post}
        onLike={(id) => toggleLike(id, user?.id || "").then(load)}
        onRepost={(id) => repost(id, user?.id || "").then(load)}
        onBookmark={(id) => toggleBookmark(id, user?.id || "").then(load)}
        onTip={(id, amt, msg) => sendTip(id, user?.id || "", "", amt, msg)} />

      <div className="border-b border-border-dark p-4 flex gap-3">
        <img src={user?.avatarUrl || ""} alt="" className={cn("w-10 h-10 rounded-full border-2 shrink-0", user?.role === "VTUBER" ? "border-cta" : "border-primary")} />
        <form onSubmit={handleReply} className="flex-1 flex gap-2">
          <input type="text" placeholder="Viết trả lời..." value={replyText} onChange={(e) => setReplyText(e.target.value)}
            className="flex-1 bg-bg-card/30 border border-border-dark rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary" />
          <button type="submit" disabled={!replyText.trim()} className="p-3 rounded-xl block-btn-primary disabled:opacity-50 cursor-pointer">
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

      <div className="flex flex-col divide-y divide-border-dark flex-1">
        <div className="px-4 py-2 text-xs font-bold text-text-muted uppercase">Trả lời ({post.replies?.length || 0})</div>
        {post.replies?.map((r) => (
          <PostCard key={r.id} post={r}
            onLike={(id) => toggleLike(id, user?.id || "").then(load)}
            onRepost={(id) => repost(id, user?.id || "").then(load)}
            onBookmark={(id) => toggleBookmark(id, user?.id || "").then(load)}
            onTip={() => {}} />
        ))}
        {(!post.replies || post.replies.length === 0) && <div className="py-12 text-center text-text-muted text-sm">Chưa có trả lời nào.</div>}
      </div>
    </>
  );
}

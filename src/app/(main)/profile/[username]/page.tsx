"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { useParams } from "next/navigation";
import { getUserProfile } from "@/app/actions/profile";
import { getPosts, toggleLike, toggleBookmark, repost, sendTip } from "@/app/actions/social";
import { toggleFollow, isFollowing as checkFollowing, getFollowCounts } from "@/app/actions/follow";
import PostCard, { PostType } from "@/components/layout/PostCard";
import { Sparkles, Calendar, Layers, UserPlus, UserCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

export default function ProfilePage() {
  const { user } = useAuth();
  const params = useParams();
  const username = params.username as string;

  const [profile, setProfile] = useState<Awaited<ReturnType<typeof getUserProfile>>>(null);
  const [posts, setPosts] = useState<PostType[]>([]);
  const [following, setFollowing] = useState(false);
  const [counts, setCounts] = useState({ followers: 0, following: 0 });
  const isOwn = user?.username === username;

  useEffect(() => {
    getUserProfile(username).then(setProfile);
    getPosts(user?.id).then((all) => setPosts(all.filter((p) => p.user.username === username)));
    if (user && !isOwn) {
      getUserProfile(username).then((p) => {
        if (p) {
          checkFollowing(user.id, p.id).then(setFollowing);
          getFollowCounts(p.id).then(setCounts);
        }
      });
    } else if (user && isOwn) {
      getFollowCounts(user.id).then(setCounts);
    }
  }, [username, user, isOwn]);

  if (!profile) return <div className="py-16 text-center text-text-muted">Đang tải...</div>;

  const handleFollow = async () => {
    if (!user || !profile) return;
    const res = await toggleFollow(user.id, profile.id);
    if (res.success) {
      setFollowing(res.following!);
      setCounts(await getFollowCounts(profile.id));
    }
  };

  const reload = async () => {
    const all = await getPosts(user?.id);
    setPosts(all.filter((p) => p.user.username === username));
  };

  return (
    <>
      <header className="sticky top-0 z-45 glass-panel border-b border-border-dark px-4 py-3.5 backdrop-blur">
        <h2 className="font-heading text-lg tracking-wider text-white uppercase">Hồ sơ</h2>
        <span className="text-[10px] text-text-muted font-bold">@{username}</span>
      </header>

      <div className="h-44 bg-bg-card/50 relative border-b border-border-dark overflow-hidden">
        <img src={profile.bannerUrl || ""} alt="Banner" className="w-full h-full object-cover" />
      </div>

      <div className="px-4 flex justify-between items-end -mt-10 relative z-10">
        <img src={profile.avatarUrl || ""} alt="" className={cn("w-20 h-20 rounded-full bg-bg-dark border-4", profile.role === "VTUBER" ? "border-cta" : "border-primary")} />
        {isOwn ? (
          <Link href="/settings" className="px-4 py-2 text-xs font-semibold rounded-xl border border-border-dark bg-bg-card/50 hover:bg-bg-card text-white cursor-pointer">Chỉnh sửa hồ sơ</Link>
        ) : (
          <button onClick={handleFollow} className={cn("px-4 py-2 text-xs font-semibold rounded-xl border cursor-pointer flex items-center gap-1.5",
            following ? "border-primary bg-primary/15 text-white" : "border-border-dark bg-bg-card/50 text-text-muted hover:text-white"
          )}>
            {following ? <><UserCheck className="w-4 h-4" /> Đang theo dõi</> : <><UserPlus className="w-4 h-4" /> Theo dõi</>}
          </button>
        )}
      </div>

      <div className="p-4 flex flex-col gap-3 border-b border-border-dark">
        <div className="flex flex-col">
          <h3 className="font-bold text-lg text-white flex items-center gap-1.5">
            {profile.displayName}
            {profile.role === "VTUBER" && <span className="text-xs bg-cta/15 text-cta border border-cta/30 px-2.5 py-0.5 rounded-full font-bold">VTuber Partner</span>}
          </h3>
          <span className="text-sm text-text-muted">@{profile.username}</span>
        </div>
        {profile.bio && <p className="text-sm text-text-main leading-relaxed">{profile.bio}</p>}
        <div className="flex gap-4 text-sm">
          <span><strong className="text-white">{counts.following}</strong> <span className="text-text-muted">đang theo dõi</span></span>
          <span><strong className="text-white">{counts.followers}</strong> <span className="text-text-muted">người theo dõi</span></span>
        </div>
        {profile.role === "VTUBER" && (
          <div className="grid grid-cols-2 gap-3 mt-2 text-xs">
            <div className="p-3 rounded-xl bg-bg-card/30 border border-border-dark flex items-start gap-2.5">
              <Calendar className="w-5 h-5 text-secondary shrink-0" />
              <div className="flex flex-col">
                <span className="text-[10px] text-text-muted font-bold uppercase">Lịch Stream:</span>
                <span className="font-semibold text-white mt-0.5">{profile.scheduleText || "Chưa thiết lập"}</span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-bg-card/30 border border-border-dark flex items-start gap-2.5">
              <Layers className="w-5 h-5 text-primary shrink-0" />
              <div className="flex flex-col">
                <span className="text-[10px] text-text-muted font-bold uppercase">Commission:</span>
                <span className="font-semibold text-white mt-0.5">{profile.commissionStatus ? "Đang mở" : "Đóng"}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col divide-y divide-border-dark flex-1">
        {posts.map((p) => (
          <PostCard key={p.id} post={p} onLike={(id) => toggleLike(id, user?.id || "").then(reload)}
            onRepost={(id) => repost(id, user?.id || "").then(reload)}
            onBookmark={(id) => toggleBookmark(id, user?.id || "").then(reload)}
            onTip={(id, amt, msg) => sendTip(id, user?.id || "", profile.id, amt, msg)} />
        ))}
        {posts.length === 0 && <div className="py-16 text-center text-text-muted text-sm">Chưa có bài đăng nào.</div>}
      </div>
    </>
  );
}

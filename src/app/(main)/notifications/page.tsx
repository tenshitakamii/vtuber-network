"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { getNotifications } from "@/app/actions/messages";
import { Heart, Repeat2, ShoppingBag, Coins, UserPlus, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

const ICONS: Record<string, React.ReactNode> = {
  LIKE: <Heart className="w-5 h-5 text-cta fill-cta" />,
  REPOST: <Repeat2 className="w-5 h-5 text-green-400" />,
  ORDER: <ShoppingBag className="w-5 h-5 text-secondary" />,
  TIP: <Coins className="w-5 h-5 text-yellow-400" />,
  FOLLOW: <UserPlus className="w-5 h-5 text-primary" />,
  REPLY: <MessageSquare className="w-5 h-5 text-primary" />,
  DM: <MessageSquare className="w-5 h-5 text-secondary" />,
};

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifs, setNotifs] = useState<Array<{ id: string; sender: { displayName: string; username: string; avatarUrl: string }; type: string; content: string; time: string; isRead: boolean }>>([]);

  useEffect(() => {
    if (user) getNotifications(user.id).then(setNotifs).catch(() => {});
  }, [user]);

  return (
    <>
      <header className="sticky top-0 z-45 glass-panel border-b border-border-dark px-4 py-3.5 backdrop-blur">
        <h2 className="font-heading text-lg tracking-wider text-white uppercase">Thông báo</h2>
        <span className="text-[10px] text-text-muted font-bold">Cập nhật hoạt động mới nhất</span>
      </header>
      <div className="flex flex-col flex-1 divide-y divide-border-dark">
        {notifs.map((n) => (
          <div key={n.id} className={cn("p-4 flex gap-3.5 items-start transition-colors", !n.isRead && "bg-primary/5 border-l-2 border-primary")}>
            <div className="mt-1">{ICONS[n.type] || ICONS.DM}</div>
            <div className="flex-1 flex gap-3 items-center justify-between">
              <div className="flex gap-2.5 items-center">
                <img src={n.sender.avatarUrl} alt="" className="w-8 h-8 rounded-full border border-border-dark bg-bg-card" />
                <div className="text-sm leading-snug">
                  <span className="font-bold text-white">@{n.sender.username}</span>{" "}
                  <span className="text-text-main">{n.content}</span>
                </div>
              </div>
              <span className="text-[10px] text-text-muted shrink-0">{n.time}</span>
            </div>
          </div>
        ))}
        {notifs.length === 0 && <div className="py-16 text-center text-text-muted text-sm">Chưa có thông báo nào.</div>}
      </div>
    </>
  );
}

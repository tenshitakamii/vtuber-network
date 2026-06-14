"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { getDMs, sendDM } from "@/app/actions/messages";
import { Send } from "lucide-react";
import { cn } from "@/lib/utils";

export default function MessagesPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Array<{ id: string; senderId: string; text: string; time: string }>>([]);
  const [chatText, setChatText] = useState("");
  const receiverId = user?.role === "VTUBER" ? "fan-1" : "vtuber-1";

  useEffect(() => {
    if (user) getDMs(user.id, receiverId).then(setMessages).catch(() => {});
  }, [user, receiverId]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatText.trim() || !user) return;
    const res = await sendDM(user.id, receiverId, chatText);
    if (res.success && res.message) {
      setMessages((prev) => [...prev, res.message!]);
      setChatText("");
    }
  };

  return (
    <>
      <header className="sticky top-0 z-45 glass-panel border-b border-border-dark px-4 py-3.5 backdrop-blur">
        <h2 className="font-heading text-lg tracking-wider text-white uppercase">Hộp thư DMs</h2>
        <span className="text-[10px] text-text-muted font-bold">Tin nhắn trực tiếp</span>
      </header>
      <div className="flex flex-col flex-1 h-[calc(100vh-120px)] justify-between bg-bg-card/10">
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
          {messages.map((msg) => {
            const isMe = msg.senderId === user?.id;
            return (
              <div key={msg.id} className={cn("flex flex-col max-w-[75%] gap-1.5", isMe ? "self-end items-end" : "self-start items-start")}>
                <div className={cn("p-3 rounded-2xl text-sm leading-relaxed", isMe ? "bg-primary text-white" : "bg-bg-card border border-border-dark text-text-main")}>
                  {msg.text}
                </div>
                <span className="text-[9px] text-text-muted px-1">{msg.time}</span>
              </div>
            );
          })}
          {messages.length === 0 && <div className="py-16 text-center text-text-muted text-sm">Chưa có tin nhắn.</div>}
        </div>
        <form onSubmit={handleSend} className="p-3 border-t border-border-dark bg-bg-dark flex gap-2">
          <input type="text" placeholder="Nhập tin nhắn..." value={chatText} onChange={(e) => setChatText(e.target.value)}
            className="flex-1 bg-bg-card border border-border-dark rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary" />
          <button type="submit" disabled={!chatText.trim()} className="p-3 rounded-xl block-btn-primary disabled:opacity-50 cursor-pointer flex items-center justify-center">
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </>
  );
}

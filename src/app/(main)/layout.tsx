"use client";

import React from "react";
import { useAuth } from "@/providers/AuthProvider";
import LeftSidebar from "@/components/layout/LeftSidebar";
import RightSidebar from "@/components/layout/RightSidebar";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-bg-dark">
        <div className="w-10 h-10 border-4 border-primary border-t-cta rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="flex justify-center max-w-[1250px] mx-auto w-full min-h-screen bg-bg-dark text-text-main relative">
      <LeftSidebar />
      <main className="flex-1 max-w-[625px] border-r border-border-dark min-h-screen flex flex-col relative pb-16 sm:pb-0">
        {children}
      </main>
      <RightSidebar />
    </div>
  );
}

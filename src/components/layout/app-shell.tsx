"use client";

import { useState } from "react";
import { Sidebar } from "./sidebar";
import { Header } from "./header";
import { ChatPanel } from "./chat-panel";
import { MobileDock } from "./mobile-dock";
import { cn } from "@/lib/utils";
import type { PermissionsEffectives } from "@/lib/permissions";

export function AppShell({
  children,
  userName,
  role,
  permissions,
  notificationCount,
  userId,
}: {
  children: React.ReactNode;
  userName: string;
  role: string;
  permissions?: PermissionsEffectives;
  notificationCount: number;
  userId: string;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-canvas flex h-screen overflow-hidden bg-background">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 transform transition-transform md:relative md:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <Sidebar role={role} permissions={permissions} />
      </div>
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header
          userName={userName}
          role={role}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          notificationCount={notificationCount}
        />
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-[1520px] p-4 pb-28 md:p-6 md:pb-8 lg:p-8">{children}</div>
        </main>
      </div>
      {role !== "CLIENT" && <ChatPanel currentUserId={userId} />}
      <MobileDock role={role} permissions={permissions} notificationCount={notificationCount} />
    </div>
  );
}

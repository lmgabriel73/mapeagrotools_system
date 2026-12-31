"use client";

import { AuthGate } from "@/components/shell/AuthGate";

import { Topbar } from "@/components/shell/Topbar";
import { Ribbon } from "@/components/shell/Ribbon";
import { WorkspaceView } from "@/components/shell/WorkspaceView";
import { StatusBar } from "@/components/shell/StatusBar";

export default function HomePage() {
  return (
    <AuthGate>
      <div className="flex h-screen flex-col">
      <Topbar />
      <Ribbon />

      <div className="grid flex-1 grid-cols-[260px_1fr] overflow-hidden">
        

        <WorkspaceView />
      </div>

      <StatusBar />
    </div>
    </AuthGate>
  );
}

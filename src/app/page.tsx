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
        <aside className="overflow-y-auto border-r border-[#d7dde3] bg-[#f8f9fa] p-2.5 text-[11px]">
          <div className="mb-2 rounded bg-[#232b35] px-2.5 py-1.5 font-semibold text-white">
            REGRAS GLOBAIS
          </div>
          <div className="space-y-1 rounded border border-[#d7dde3] bg-white p-2.5 font-mono text-[10.5px]">
            <div>CRS: SIRGAS 2000</div>
            <div>Início: Mais ao norte (oeste)</div>
            <div>Orientação: Sentido horário</div>
            <div>X / Y: 4 casas decimais</div>
            <div>Z: 3 casas decimais</div>
          </div>
        </aside>

        <WorkspaceView />
      </div>

      <StatusBar />
    </div>
    </AuthGate>
  );
}

"use client";

import { useProjectStore } from "@/store";
type ModuleId = Parameters<ReturnType<typeof useProjectStore.getState>["setActiveModule"]>[0];

const PRIMARY_TABS: Array<{ id: ModuleId; label: string }> = [
  { id: "desenho", label: "DESENHO" },
  { id: "importar", label: "IMPORTAR" },
  { id: "exportar", label: "EXPORTAR" },
  { id: "sala-tecnica", label: "SALA TÉCNICA" },
  { id: "documentos", label: "DOCUMENTOS" },
  { id: "configuracoes", label: "CONFIGURAÇÕES" },
];

const SECONDARY_TABS: Array<{ id: ModuleId; label: string }> = [
  { id: "calculos", label: "CÁLCULOS" },
  { id: "ajustamento-rtk", label: "AJUSTAMENTO RTK" },
  { id: "reconstituicao", label: "RECONSTITUIÇÃO" },
];

export function Topbar() {
  const activeModule = useProjectStore((s) => s.activeModule);
  const setActiveModule = useProjectStore((s) => s.setActiveModule);

  const renderTab = (tab: { id: ModuleId; label: string }) => {
    const active = activeModule === tab.id;
    return (
      <button
        key={tab.id}
        type="button"
        onClick={() => setActiveModule(tab.id)}
        className={`cursor-pointer rounded px-2.5 py-1 text-[10.5px] font-semibold tracking-wide transition-colors ${
          active
            ? "bg-[#1e9e54] text-white"
            : "text-[#e2e8f0] hover:bg-white/10 hover:text-white"
        }`}
      >
        {tab.label}
      </button>
    );
  };

  return (
    <header className="w-full select-none">
      <div className="flex h-14 items-center gap-5 bg-[#1a2226] px-6">
        <img
          src="/logo-mapeagrotools.png"
          alt="Logo MapeagroTools"
          className="h-11 w-auto object-contain"
        />
        <span className="text-[23.4px] leading-tight font-bold tracking-wide text-white">
          Mapeagro Tools - Engenharia e Agrimensura Rural
        </span>
      </div>
      <div className="h-[3px] w-full bg-[#e5e9ee]" />
      <nav className="flex flex-wrap items-center gap-1 bg-[#1f292e] px-24 py-1.5">
        {PRIMARY_TABS.map(renderTab)}
        <span className="mx-1.5 h-4 w-px bg-white/25" aria-hidden="true" />
        {SECONDARY_TABS.map(renderTab)}
      </nav>
    </header>
  );
}
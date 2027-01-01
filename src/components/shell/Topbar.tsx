"use client";

import { AuthBar } from "@/components/shell/AuthBar";
import { useProjectStore } from "@/store";
import { MODULE_TABS } from "@/store/slices/ui.slice";

export function Topbar() {
  const activeModule = useProjectStore((s) => s.activeModule);
  const setActiveModule = useProjectStore((s) => s.setActiveModule);

  return (
    <header className="flex h-[49.4px] items-center gap-1 overflow-x-auto border-b border-[#121619] bg-[#1f2429] px-3 text-[#e5e9ed]">
      <div className="mr-3 flex shrink-0 items-center gap-2 whitespace-nowrap">
        <img src="/logo-mapeagrotools.png" alt="Logo MapeagroTools" className="h-6 w-auto object-contain" />
        <div className="leading-tight">
          <span className="block text-[13px] font-bold text-white">MapeagroTools</span>
          <span className="block text-[9.5px] text-[#9aa5b1]">Engenharia e Agrimensura Rural</span>
        </div>
      </div>
      {MODULE_TABS.map((tab, idx) => {
        const active = activeModule === tab.id;
        const activeCls = tab.complementary
          ? "border-[#8ab4c4] bg-[#264653] text-white"
          : "border-[#8ee5b2] bg-[#1e9e54] text-white";
        return (
          <div key={tab.id} className="flex h-full items-center">
            {idx === 6 && <span className="mx-1.5 h-5 w-px bg-[#39414a]" />}
            <button
              type="button"
              onClick={() => setActiveModule(tab.id)}
              className={`inline-flex h-full items-center justify-center whitespace-nowrap border-b-[3px] px-2.5 text-[11px] font-semibold ${
                active ? activeCls : "border-transparent text-[#c8d1d9] hover:bg-white/10 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          </div>
        );
      })}
      <div className="ml-auto"><AuthBar /></div>
</header>
  );
}

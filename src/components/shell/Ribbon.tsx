"use client";

import { DesenhoImportarRibbon } from "@/components/shell/DesenhoImportarRibbon";
import { useProjectStore } from "@/store";
import { MODULE_RIBBONS } from "@/features/registry";

export function Ribbon() {
  const activeModule = useProjectStore((s) => s.activeModule);
  const activeTool = useProjectStore((s) => s.activeTool);
  const setActiveTool = useProjectStore((s) => s.setActiveTool);
  const groups = MODULE_RIBBONS[activeModule];

  const activeEntry = groups
    .flatMap((g) => g.tools)
    .find(
      (t) =>
        t.label === activeTool ||
        t.subitems?.some((sub) => `${t.label} > ${sub}` === activeTool)
    );

  if (activeModule === "desenho" || activeModule === "importar") {
    return <DesenhoImportarRibbon mode={activeModule} />;
  }

  return (
    <div className="border-b border-[#d7dde3] bg-[#f8f9fa]">
      <nav className="flex items-stretch gap-3 overflow-x-auto px-3 py-1.5">
        {groups.map((grp) => (
          <div
            key={grp.group}
            className="flex shrink-0 flex-col justify-between border-r border-[#dce2e8] pr-3 last:border-r-0"
          >
            <div className="flex flex-wrap gap-1">
              {grp.tools.map((tool) => {
                const selected =
                  activeTool === tool.label ||
                  activeTool.startsWith(`${tool.label} > `);
                if (activeModule === "desenho" || activeModule === "importar") {
    return <DesenhoImportarRibbon mode={activeModule} />;
  }

  return (
                  <button
                    key={tool.label}
                    type="button"
                    title={tool.detail ?? tool.label}
                    onClick={() => setActiveTool(tool.label)}
                    className={`cursor-pointer rounded border px-2 py-1 text-[10.5px] whitespace-nowrap ${
                      selected
                        ? "border-[#1e9e54] bg-[#e6f6ec] font-semibold text-[#136c39]"
                        : "border-[#d7dde3] bg-white text-[#2f3b46] hover:bg-[#eef2f5]"
                    }`}
                  >
                    {tool.label}
                    {tool.subitems ? " ▾" : ""}
                  </button>
                );
              })}
            </div>
            <span className="mt-1 text-center text-[9.5px] font-semibold uppercase tracking-wide text-[#6b7785]">
              {grp.group}
            </span>
          </div>
        ))}
      </nav>

      {activeEntry && (activeEntry.detail || activeEntry.subitems) && (
        <div className="flex flex-wrap items-center gap-1.5 border-t border-[#e3e8ee] bg-[#eef2f6] px-3 py-1 text-[10.5px] text-[#334155]">
          <span className="font-semibold">{activeEntry.label}:</span>
          {activeEntry.detail && (
            <span className="text-[#52606d]">{activeEntry.detail}</span>
          )}
          {activeEntry.subitems?.map((sub) => {
            const fullKey = `${activeEntry.label} > ${sub}`;
            const subActive = activeTool === fullKey;
            if (activeModule === "desenho" || activeModule === "importar") {
    return <DesenhoImportarRibbon mode={activeModule} />;
  }

  return (
              <button
                key={sub}
                type="button"
                onClick={() => setActiveTool(fullKey)}
                className={`cursor-pointer rounded border px-2 py-0.5 text-[10px] ${
                  subActive
                    ? "border-[#264653] bg-[#264653] font-semibold text-white"
                    : "border-[#cbd5e1] bg-white text-[#1f2933] hover:bg-[#e2e8f0]"
                }`}
              >
                {sub}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

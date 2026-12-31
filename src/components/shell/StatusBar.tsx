"use client";

import { useProjectStore } from "@/store";
import { formatXY, formatZ } from "@/lib/geo/format";
import { normalizePolygon } from "@/lib/geo/normalize-polygon";

export function StatusBar() {
  const activeModule = useProjectStore((s) => s.activeModule);
  const activeTool = useProjectStore((s) => s.activeTool);
  const utmZone = useProjectStore((s) => s.utmZone);
  const points = useProjectStore((s) => s.points);
  const first = normalizePolygon(Object.values(points))[0];

  return (
    <footer className="flex items-center justify-between border-t border-[#d7dde3] bg-[#e9edf1] px-3 py-1 font-mono text-[11px] text-[#5c6873]">
      <span>
        MapeagroTools | SIRGAS 2000 {utmZone} | {activeModule.toUpperCase()} &gt; {activeTool}
      </span>
      {first && (
        <span>
          E: {formatXY(first.x)} m | N: {formatXY(first.y)} m | Z: {formatZ(first.z)} m
        </span>
      )}
      <span className="font-mono text-[10px] text-[#334155]"><strong>REGRAS GLOBAIS:</strong> CRS: SIRGAS 2000 | Início: Mais ao norte (oeste) | Orientação: Sentido horário | X/Y: 4 casas decimais | Z: 3 casas decimais</span>
</footer>
  );
}

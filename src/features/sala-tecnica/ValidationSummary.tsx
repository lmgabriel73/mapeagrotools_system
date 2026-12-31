"use client";

import { useProjectStore } from "@/store";
import { computePolygonMetrics, formatDms } from "@/lib/geo/metrics";
import { formatXY, formatZ } from "@/lib/geo/format";
import { validateForOds } from "@/lib/geo/validate";

export function ValidationSummary() {
  const points = useProjectStore((s) => s.points);
  const list = Object.values(points);
  const { ordered, areaM2, areaHa, perimeterM, segments } = computePolygonMetrics(list);
  const issues = validateForOds(list);

  return (
    <div className="mb-3 space-y-2 rounded border border-[#d7dde3] bg-[#f8fafc] p-2.5 text-[11px]">
      <div className="flex flex-wrap gap-4 font-mono">
        <span>Área: <strong>{formatXY(areaM2)} m²</strong> ({formatXY(areaHa)} ha)</span>
        <span>Perímetro: <strong>{formatXY(perimeterM)} m</strong></span>
        {ordered[0] && (
          <span>
            Início (N/O): <strong>{ordered[0].code}</strong> (Z {formatZ(ordered[0].z)} m)
          </span>
        )}
        <span>Pendências pré-ODS: <strong>{issues.length}</strong></span>
      </div>

      {segments[0] && (
        <div className="font-mono text-[10.5px] text-[#475569]">
          1º lado: {ordered[0].code} → {segments[0].to} | Az {formatDms(segments[0].azimuthDeg)} | Dist {formatXY(segments[0].distanceM)} m | ΔZ {formatZ(segments[0].deltaZ)} m
        </div>
      )}

      {issues.length > 0 && (
        <ul className="space-y-0.5 text-[10.5px] text-[#9a3412]">
          {issues.map((it, idx) => (
            <li key={idx}>
              [{it.level.toUpperCase()}] {it.message}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

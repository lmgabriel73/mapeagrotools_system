"use client";

import { useState } from "react";
import { useProjectStore } from "@/store";
import type { CoordPoint } from "@/store/types";
import { computePolygonMetrics } from "@/lib/geo/metrics";
import { formatXY, formatZ } from "@/lib/geo/format";

export function GlebaSplitPanel() {
  const points = useProjectStore((s) => s.points);
  const { ordered } = computePolygonMetrics(Object.values(points));
  const [idxA, setIdxA] = useState(0);
  const [idxB, setIdxB] = useState(2);
  const [status, setStatus] = useState("Escolha dois vértices não adjacentes para dividir a gleba.");

  const n = ordered.length;
  const safeA = n > 0 ? Math.min(idxA, n - 1) : 0;
  const safeB = n > 0 ? Math.min(idxB, n - 1) : 0;

  const buildRing = (start: number, end: number): CoordPoint[] => {
    const ring: CoordPoint[] = [];
    let i = start;
    while (true) {
      ring.push(ordered[i]);
      if (i === end || ring.length > n) break;
      i = (i + 1) % n;
    }
    return ring;
  };

  const canSplit = n >= 4 && safeA !== safeB;
  const ringA = canSplit ? buildRing(safeA, safeB) : [];
  const ringB = canSplit ? buildRing(safeB, safeA) : [];
  const validSplit = ringA.length >= 3 && ringB.length >= 3;

  const metricsA = validSplit ? computePolygonMetrics(ringA) : null;
  const metricsB = validSplit ? computePolygonMetrics(ringB) : null;

  const applyGleba = (label: string, ring: CoordPoint[]) => {
    const nextMap: Record<string, CoordPoint> = {};
    for (const pt of ring) nextMap[pt.id] = pt;
    useProjectStore.setState({ points: nextMap });
    setStatus(`${label} aplicada no estado compartilhado (${ring.length} vértices).`);
  };

  return (
    <div className="mb-3 space-y-2 rounded border border-[#cfd8e3] bg-[#f4f7fa] p-3 text-[11px]">
      <div className="flex flex-wrap items-center gap-2">
        <strong className="text-[#1f2933]">Divisor de Gleba (2 partes):</strong>
        <select
          value={safeA}
          onChange={(e) => setIdxA(Number(e.target.value))}
          className="rounded border border-[#cbd5e1] bg-white px-2 py-0.5 font-mono"
        >
          {ordered.map((pt, i) => (
            <option key={pt.id} value={i}>
              {i + 1}. {pt.code}
            </option>
          ))}
        </select>
        <span>até</span>
        <select
          value={safeB}
          onChange={(e) => setIdxB(Number(e.target.value))}
          className="rounded border border-[#cbd5e1] bg-white px-2 py-0.5 font-mono"
        >
          {ordered.map((pt, i) => (
            <option key={pt.id} value={i}>
              {i + 1}. {pt.code}
            </option>
          ))}
        </select>
      </div>

      {validSplit && metricsA && metricsB ? (
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded border border-[#cbd5e1] bg-white p-2 font-mono text-[10.5px]">
            <div className="font-sans font-semibold text-[#1e293b]">Gleba A ({metricsA.ordered.length} vértices)</div>
            <div>Área: {formatXY(metricsA.areaM2)} m² ({formatXY(metricsA.areaHa)} ha)</div>
            <div>Perímetro: {formatXY(metricsA.perimeterM)} m</div>
            <div>Início N/O: {metricsA.ordered[0].code} (Z {formatZ(metricsA.ordered[0].z)} m)</div>
            <button
              type="button"
              onClick={() => applyGleba("Gleba A", metricsA.ordered)}
              className="mt-1.5 cursor-pointer rounded bg-[#1e9e54] px-2 py-0.5 font-sans text-[10.5px] font-semibold text-white hover:bg-[#178244]"
            >
              Usar Gleba A
            </button>
          </div>
          <div className="rounded border border-[#cbd5e1] bg-white p-2 font-mono text-[10.5px]">
            <div className="font-sans font-semibold text-[#1e293b]">Gleba B ({metricsB.ordered.length} vértices)</div>
            <div>Área: {formatXY(metricsB.areaM2)} m² ({formatXY(metricsB.areaHa)} ha)</div>
            <div>Perímetro: {formatXY(metricsB.perimeterM)} m</div>
            <div>Início N/O: {metricsB.ordered[0].code} (Z {formatZ(metricsB.ordered[0].z)} m)</div>
            <button
              type="button"
              onClick={() => applyGleba("Gleba B", metricsB.ordered)}
              className="mt-1.5 cursor-pointer rounded bg-[#264653] px-2 py-0.5 font-sans text-[10.5px] font-semibold text-white hover:bg-[#1d3540]"
            >
              Usar Gleba B
            </button>
          </div>
        </div>
      ) : (
        <div className="font-mono text-[10px] text-[#9a3412]">
          Selecione dois vértices não adjacentes em um perímetro com 4 ou mais vértices.
        </div>
      )}

      <div className="font-mono text-[10px] text-[#475569]">{status}</div>
    </div>
  );
}

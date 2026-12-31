"use client";

import { useState } from "react";
import { useProjectStore } from "@/store";
import { computePolygonMetrics, formatDms } from "@/lib/geo/metrics";
import { formatXY, formatZ } from "@/lib/geo/format";

export function SegmentsTablePanel() {
  const points = useProjectStore((s) => s.points);
  const [copiedMsg, setCopiedMsg] = useState("");
  const { ordered, segments } = computePolygonMetrics(Object.values(points));

  if (ordered.length < 3) {
    return null;
  }

  const buildTsv = () => {
    const header = ["LADO", "DE", "PARA", "AZIMUTE", "RUMO", "DISTANCIA_M", "DELTA_Z_M", "CONFRONTANTE"].join("\t");
    const rows = ordered.map((pt, i) => {
      const seg = segments[i];
      return [
        i + 1,
        pt.code,
        seg.to,
        formatDms(seg.azimuthDeg),
        seg.bearing,
        formatXY(seg.distanceM),
        formatZ(seg.deltaZ),
        seg.confrontante,
      ].join("\t");
    });
    return [header, ...rows].join("\r\n");
  };

  const handleCopy = async () => {
    const tsv = buildTsv();
    try {
      await navigator.clipboard.writeText(tsv);
      setCopiedMsg("Lados copiados (TSV).");
    } catch {
      const ta = document.createElement("textarea");
      ta.value = tsv;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopiedMsg("Lados copiados (TSV).");
    }
  };

  return (
    <div className="mb-3 space-y-2 overflow-x-auto rounded border border-[#cfd8e3] bg-[#f4f7fa] p-3 text-[11px]">
      <div className="flex flex-wrap items-center gap-2">
        <strong className="text-[#1f2933]">Tabela Analítica de Lados (sentido horário):</strong>
        <button
          type="button"
          onClick={handleCopy}
          className="cursor-pointer rounded border border-[#264653] bg-white px-2.5 py-0.5 font-semibold text-[#264653] hover:bg-[#e6eff2]"
        >
          Copiar lados (TSV)
        </button>
        {copiedMsg && (
          <span className="font-mono text-[10px] text-[#475569]">{copiedMsg}</span>
        )}
      </div>

      <table className="w-full max-w-4xl border-collapse bg-white font-mono text-[10.5px]">
        <thead>
          <tr className="border-b border-[#d7dde3] bg-[#eef2f6] text-left">
            <th className="p-1.5">#</th>
            <th className="p-1.5">De</th>
            <th className="p-1.5">Para</th>
            <th className="p-1.5">Azimute</th>
            <th className="p-1.5">Rumo</th>
            <th className="p-1.5">Distância (m)</th>
            <th className="p-1.5">ΔZ (m)</th>
            <th className="p-1.5">Confrontante</th>
          </tr>
        </thead>
        <tbody>
          {ordered.map((pt, i) => {
            const seg = segments[i];
            return (
              <tr key={`${pt.id}-${seg.to}`} className="border-b border-[#e6ebef]">
                <td className="p-1.5">{i + 1}</td>
                <td className="p-1.5 font-semibold">{pt.code}</td>
                <td className="p-1.5">{seg.to}</td>
                <td className="p-1.5">{formatDms(seg.azimuthDeg)}</td>
                <td className="p-1.5">{seg.bearing}</td>
                <td className="p-1.5">{formatXY(seg.distanceM)}</td>
                <td className="p-1.5">{formatZ(seg.deltaZ)}</td>
                <td className="p-1.5 font-sans">{seg.confrontante || "-"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

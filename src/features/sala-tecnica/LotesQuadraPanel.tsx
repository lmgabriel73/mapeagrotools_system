"use client";

import { useState } from "react";
import { useProjectStore } from "@/store";
import type { CoordPoint } from "@/store/types";
import { computePolygonMetrics } from "@/lib/geo/metrics";
import { formatXY, formatZ } from "@/lib/geo/format";

const toNum = (raw: string) => {
  const n = Number(raw.replace(",", "."));
  return Number.isFinite(n) ? n : 0;
};

interface GeneratedLot {
  index: number;
  label: string;
  frontageM: number;
  depthM: number;
  areaM2: number;
  corners: CoordPoint[];
}

export function LotesQuadraPanel() {
  const points = useProjectStore((s) => s.points);
  const { ordered } = computePolygonMetrics(Object.values(points));

  const [quadra, setQuadra] = useState("Q1");
  const [testadaRaw, setTestadaRaw] = useState("10.0000");
  const [profRaw, setProfRaw] = useState("25.0000");
  const [qtdRaw, setQtdRaw] = useState("4");
  const [side, setSide] = useState<"direita" | "esquerda">("direita");
  const [status, setStatus] = useState(
    "Os lotes são gerados ao longo do 1º lado (vértice mais ao norte/oeste -> próximo)."
  );

  const testada = Math.max(toNum(testadaRaw), 0.1);
  const prof = Math.max(toNum(profRaw), 0.1);
  const qtd = Math.min(Math.max(Math.floor(toNum(qtdRaw)), 1), 60);

  const p0 = ordered[0];
  const p1 = ordered[1];
  const lots: GeneratedLot[] = [];

  if (p0 && p1) {
    const dx = p1.x - p0.x;
    const dy = p1.y - p0.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const sign = side === "direita" ? 1 : -1;
    const nx = sign * uy;
    const ny = sign * -ux;
    const zFixed = Number(p0.z.toFixed(3));

    for (let i = 0; i < qtd; i++) {
      const s0 = i * testada;
      const s1 = (i + 1) * testada;
      const num = String(i + 1).padStart(2, "0");
      const label = `${quadra}-L${num}`;
      const rawCorners = [
        { x: p0.x + ux * s0, y: p0.y + uy * s0 },
        { x: p0.x + ux * s1, y: p0.y + uy * s1 },
        { x: p0.x + ux * s1 + nx * prof, y: p0.y + uy * s1 + ny * prof },
        { x: p0.x + ux * s0 + nx * prof, y: p0.y + uy * s0 + ny * prof },
      ];
      const corners: CoordPoint[] = rawCorners.map((c, idx) => ({
        id: `lot-${i + 1}-${idx + 1}`,
        code: `${label}-P-000${idx + 1}`,
        x: Number(c.x.toFixed(4)),
        y: Number(c.y.toFixed(4)),
        z: zFixed,
        method: "PA1",
      }));
      lots.push({
        index: i + 1,
        label,
        frontageM: testada,
        depthM: prof,
        areaM2: testada * prof,
        corners,
      });
    }
  }

  const applyLot = (lot: GeneratedLot) => {
    const nextMap: Record<string, CoordPoint> = {};
    for (const pt of lot.corners) nextMap[pt.id] = pt;
    useProjectStore.setState({ points: nextMap });
    setStatus(
      `${lot.label} aplicado no estado compartilhado (${formatXY(lot.areaM2)} m², Z ${formatZ(lot.corners[0].z)} m).`
    );
  };

  const handleCopyTsv = async () => {
    const header = "LOTE\tTESTADA_M\tPROFUNDIDADE_M\tAREA_M2\tE_INICIO\tN_INICIO\tZ_M";
    const rows = lots.map((l) =>
      [
        l.label,
        formatXY(l.frontageM),
        formatXY(l.depthM),
        formatXY(l.areaM2),
        formatXY(l.corners[0].x),
        formatXY(l.corners[0].y),
        formatZ(l.corners[0].z),
      ].join("\t")
    );
    const tsv = [header, ...rows].join("\r\n");
    try {
      await navigator.clipboard.writeText(tsv);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = tsv;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setStatus(`Quadro de ${lots.length} lote(s) copiado em TSV.`);
  };

  if (ordered.length < 2) return null;

  return (
    <div className="mb-3 space-y-2 rounded border border-[#cfd8e3] bg-[#f4f7fa] p-3 text-[11px]">
      <div className="flex flex-wrap items-end gap-2 font-mono">
        <strong className="self-center font-sans text-[#1f2933]">Lotes e Quadras:</strong>
        <label className="flex flex-col">
          Quadra
          <input value={quadra} onChange={(e) => setQuadra(e.target.value)} className="mt-0.5 w-16 rounded border border-[#cbd5e1] bg-white px-1.5 py-0.5" />
        </label>
        <label className="flex flex-col">
          Testada (m)
          <input value={testadaRaw} onChange={(e) => setTestadaRaw(e.target.value)} className="mt-0.5 w-24 rounded border border-[#cbd5e1] bg-white px-1.5 py-0.5" />
        </label>
        <label className="flex flex-col">
          Profundidade (m)
          <input value={profRaw} onChange={(e) => setProfRaw(e.target.value)} className="mt-0.5 w-24 rounded border border-[#cbd5e1] bg-white px-1.5 py-0.5" />
        </label>
        <label className="flex flex-col">
          Qtd. lotes
          <input value={qtdRaw} onChange={(e) => setQtdRaw(e.target.value)} className="mt-0.5 w-16 rounded border border-[#cbd5e1] bg-white px-1.5 py-0.5" />
        </label>
        <label className="flex flex-col font-sans">
          Lado
          <select value={side} onChange={(e) => setSide(e.target.value as "direita" | "esquerda")} className="mt-0.5 rounded border border-[#cbd5e1] bg-white px-2 py-0.5">
            <option value="direita">À direita (interno)</option>
            <option value="esquerda">À esquerda (externo)</option>
          </select>
        </label>
        <button
          type="button"
          onClick={handleCopyTsv}
          className="cursor-pointer rounded border border-[#264653] bg-white px-2.5 py-1 font-sans font-semibold text-[#264653] hover:bg-[#e6eff2]"
        >
          Copiar lotes (TSV)
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
        {lots.map((lot) => (
          <button
            key={lot.label}
            type="button"
            onClick={() => applyLot(lot)}
            className="cursor-pointer rounded border border-[#cbd5e1] bg-white px-2 py-1 text-left hover:border-[#1e9e54] hover:bg-[#e6f6ec]"
          >
            <strong>{lot.label}</strong> — {formatXY(lot.areaM2)} m²
          </button>
        ))}
      </div>

      <div className="font-mono text-[10px] text-[#475569]">{status}</div>
    </div>
  );
}
"use client";

import { useState } from "react";
import { useProjectStore } from "@/store";
import { normalizePolygon } from "@/lib/geo/normalize-polygon";
import { formatXY, formatZ } from "@/lib/geo/format";

type CalcKind = "INTERP" | "PT8" | "PA2" | "RN";

export function VirtualVertexPanel() {
  const points = useProjectStore((s) => s.points);
  const upsertPoint = useProjectStore((s) => s.upsertPoint);
  const ordered = normalizePolygon(Object.values(points));

  const [kind, setKind] = useState<CalcKind>("PT8");
  const [ratio, setRatio] = useState("0.50");
  const [offsetM, setOffsetM] = useState("5.0000");
  const [status, setStatus] = useState("Pronto para gerar vértice virtual.");

  const handleGenerate = () => {
    if (ordered.length < 2) {
      setStatus("É necessário ao menos 2 vértices no projeto.");
      return;
    }

    const a = ordered[0];
    const b = ordered[1];
    const t = Math.min(Math.max(Number(ratio.replace(",", ".")) || 0.5, 0.01), 0.99);
    const off = Number(offsetM.replace(",", ".")) || 0;

    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;

    const x = a.x + dx * t + (kind === "PA2" ? nx * off : 0);
    const y = a.y + dy * t + (kind === "PA2" ? ny * off : 0);
    const z = a.z + (b.z - a.z) * t;
    const seq = String(ordered.length + 1).padStart(4, "0");
    const code = `AKOP-V-${seq}`;

    upsertPoint({
      id: `v-${Date.now()}`,
      code,
      x,
      y,
      z,
      method: kind === "INTERP" ? "PT7" : kind,
      confrontante: a.confrontante,
    });

    setStatus(
      `${code} (${kind}) inserido: E ${formatXY(x)} | N ${formatXY(y)} | Z ${formatZ(z)}`
    );
  };

  return (
    <div className="mb-3 space-y-2 rounded border border-[#cfd8e3] bg-[#f4f7fa] p-3 text-[11px]">
      <div className="flex flex-wrap items-end gap-2">
        <label className="flex flex-col">
          Tipo
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value as CalcKind)}
            className="mt-0.5 rounded border border-[#cbd5e1] bg-white px-2 py-0.5"
          >
            <option value="INTERP">Ponto interpolado</option>
            <option value="PT8">PT8 (alinhamento)</option>
            <option value="PA2">PA2 (paralelo)</option>
            <option value="RN">RN (referência de nível)</option>
          </select>
        </label>
        <label className="flex flex-col font-mono">
          Fração (0 a 1)
          <input
            value={ratio}
            onChange={(e) => setRatio(e.target.value)}
            className="mt-0.5 w-20 rounded border border-[#cbd5e1] bg-white px-1.5 py-0.5"
          />
        </label>
        <label className="flex flex-col font-mono">
          Afastamento PA2 (m)
          <input
            value={offsetM}
            onChange={(e) => setOffsetM(e.target.value)}
            className="mt-0.5 w-28 rounded border border-[#cbd5e1] bg-white px-1.5 py-0.5"
          />
        </label>
        <button
          type="button"
          onClick={handleGenerate}
          className="cursor-pointer rounded bg-[#264653] px-3 py-1 font-semibold text-white hover:bg-[#1d3540]"
        >
          Inserir no perímetro
        </button>
      </div>
      <div className="font-mono text-[10.5px] text-[#334155]">{status}</div>
    </div>
  );
}

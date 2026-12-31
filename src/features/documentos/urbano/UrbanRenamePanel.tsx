"use client";

import { useState } from "react";
import { useProjectStore } from "@/store";
import { normalizePolygon } from "@/lib/geo/normalize-polygon";

export function UrbanRenamePanel() {
  const points = useProjectStore((s) => s.points);
  const updatePoint = useProjectStore((s) => s.updatePoint);
  const [origem, setOrigem] = useState("AKOP");
  const [ru, setRu] = useState<"U" | "R">("U");
  const [tipo, setTipo] = useState<"M" | "P" | "V">("P");
  const [status, setStatus] = useState("Pronto para aplicar nomenclatura urbana.");

  const ordered = normalizePolygon(Object.values(points));

  const cycleTipo = () => {
    setTipo((curr) => (curr === "P" ? "M" : curr === "M" ? "V" : "P"));
  };

  const handleApply = () => {
    const prefix = origem.trim().toUpperCase() || "AKOP";
    ordered.forEach((pt, idx) => {
      const seq = String(idx + 1).padStart(4, "0");
      updatePoint(pt.id, { code: `${prefix}-${ru}-${tipo}-${seq}` });
    });
    setStatus(`${ordered.length} vértices renomeados (${prefix}-${ru}-${tipo}-0001...).`);
  };

  return (
    <div className="mb-3 space-y-2 rounded border border-[#cfd8e3] bg-[#f4f7fa] p-3 text-[11px]">
      <div className="flex flex-wrap items-end gap-2">
        <label className="flex flex-col font-mono">
          Origem
          <input
            value={origem}
            onChange={(e) => setOrigem(e.target.value)}
            className="mt-0.5 w-24 rounded border border-[#cbd5e1] bg-white px-2 py-0.5"
          />
        </label>
        <label className="flex flex-col font-mono">
          R/U
          <select
            value={ru}
            onChange={(e) => setRu(e.target.value as "U" | "R")}
            className="mt-0.5 rounded border border-[#cbd5e1] bg-white px-2 py-0.5"
          >
            <option value="U">U (Urbano)</option>
            <option value="R">R (Rural)</option>
          </select>
        </label>
        <button
          type="button"
          onClick={cycleTipo}
          title="Alternar tipo do vértice (P / M / V)"
          className="cursor-pointer rounded border border-[#264653] bg-white px-2.5 py-1 font-mono font-bold text-[#264653] hover:bg-[#e6eff2]"
        >
          T: {tipo}
        </button>
        <button
          type="button"
          onClick={handleApply}
          className="cursor-pointer rounded bg-[#1e9e54] px-3 py-1 font-semibold text-white hover:bg-[#178244]"
        >
          Aplicar nomenclatura
        </button>
      </div>
      <div className="font-mono text-[10px] text-[#334155]">{status}</div>
    </div>
  );
}

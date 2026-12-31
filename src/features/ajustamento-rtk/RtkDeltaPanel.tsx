"use client";

import { useState } from "react";
import { useProjectStore } from "@/store";

export function RtkDeltaPanel() {
  const applyRtkDelta = useProjectStore((s) => s.applyRtkDelta);
  const [dx, setDx] = useState("0.0120");
  const [dy, setDy] = useState("-0.0080");
  const [dz, setDz] = useState("0.015");

  const handleApply = () => {
    const nx = Number(dx.replace(",", "."));
    const ny = Number(dy.replace(",", "."));
    const nz = Number(dz.replace(",", "."));
    if ([nx, ny, nz].every(Number.isFinite)) applyRtkDelta(nx, ny, nz);
  };

  return (
    <div className="mb-4 flex flex-wrap items-end gap-2 rounded border border-[#cfd8e3] bg-[#f4f7fa] p-2.5 text-[11px]">
      <label className="flex flex-col font-mono">
        ΔX (m)
        <input value={dx} onChange={(e) => setDx(e.target.value)} className="mt-0.5 w-24 rounded border border-[#cbd5e1] bg-white px-1.5 py-0.5" />
      </label>
      <label className="flex flex-col font-mono">
        ΔY (m)
        <input value={dy} onChange={(e) => setDy(e.target.value)} className="mt-0.5 w-24 rounded border border-[#cbd5e1] bg-white px-1.5 py-0.5" />
      </label>
      <label className="flex flex-col font-mono">
        ΔZ (m)
        <input value={dz} onChange={(e) => setDz(e.target.value)} className="mt-0.5 w-20 rounded border border-[#cbd5e1] bg-white px-1.5 py-0.5" />
      </label>
      <button
        type="button"
        onClick={handleApply}
        className="cursor-pointer rounded bg-[#264653] px-3 py-1 font-semibold text-white hover:bg-[#1d3540]"
      >
        Aplicar translação RTK (PPP IBGE)
      </button>
    </div>
  );
}

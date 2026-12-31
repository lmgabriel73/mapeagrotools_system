"use client";

import { useState } from "react";
import { useProjectStore } from "@/store";
import { formatXY, formatZ } from "@/lib/geo/format";
import { downloadTextFile } from "@/lib/io/write-txt-csv";

const toNum = (raw: string) => {
  const n = Number(raw.replace(",", "."));
  return Number.isFinite(n) ? n : 0;
};

export function RtkDeltaPanel() {
  const points = useProjectStore((s) => s.points);
  const utmZone = useProjectStore((s) => s.utmZone);
  const applyRtkDelta = useProjectStore((s) => s.applyRtkDelta);

  const [dx, setDx] = useState("0.0120");
  const [dy, setDy] = useState("-0.0080");
  const [dz, setDz] = useState("0.015");
  const [baseSigE, setBaseSigE] = useState("0.0050");
  const [baseSigN, setBaseSigN] = useState("0.0060");
  const [baseSigZ, setBaseSigZ] = useState("0.010");
  const [roverSigE, setRoverSigE] = useState("0.0120");
  const [roverSigN, setRoverSigN] = useState("0.0140");
  const [roverSigZ, setRoverSigZ] = useState("0.020");
  const [status, setStatus] = useState("Pronto para aplicar translação RTK.");

  const sigE = Math.hypot(toNum(baseSigE), toNum(roverSigE));
  const sigN = Math.hypot(toNum(baseSigN), toNum(roverSigN));
  const sigZ = Math.hypot(toNum(baseSigZ), toNum(roverSigZ));

  const handleApply = () => {
    const nx = toNum(dx);
    const ny = toNum(dy);
    const nz = toNum(dz);
    applyRtkDelta(nx, ny, nz);
    setStatus(
      `Translação aplicada em ${Object.keys(points).length} vértices (ΔX ${formatXY(nx)} m, ΔY ${formatXY(ny)} m, ΔZ ${formatZ(nz)} m).`
    );
  };

  const handleReport = () => {
    const report = [
      "RELATÓRIO DE AJUSTAMENTO RTK — PPP IBGE",
      `Sistema: SIRGAS 2000 / UTM Fuso ${utmZone}`,
      `Vértices ajustados: ${Object.keys(points).length}`,
      `Translação: ΔX = ${formatXY(toNum(dx))} m | ΔY = ${formatXY(toNum(dy))} m | ΔZ = ${formatZ(toNum(dz))} m`,
      `Sigma Base (PPP): σE = ${formatXY(toNum(baseSigE))} m | σN = ${formatXY(toNum(baseSigN))} m | σZ = ${formatZ(toNum(baseSigZ))} m`,
      `Sigma Rover (RTK): σE = ${formatXY(toNum(roverSigE))} m | σN = ${formatXY(toNum(roverSigN))} m | σZ = ${formatZ(toNum(roverSigZ))} m`,
      `Sigma Propagado: σE = ${formatXY(sigE)} m | σN = ${formatXY(sigN)} m | σZ = ${formatZ(sigZ)} m`,
    ].join("\r\n");
    downloadTextFile("relatorio-ajustamento-rtk.txt", report);
  };

  return (
    <div className="mb-4 space-y-2 rounded border border-[#cfd8e3] bg-[#f4f7fa] p-3 text-[11px]">
      <div className="flex flex-wrap items-end gap-2 font-mono">
        <label className="flex flex-col">
          ΔX (m)
          <input value={dx} onChange={(e) => setDx(e.target.value)} className="mt-0.5 w-24 rounded border border-[#cbd5e1] bg-white px-1.5 py-0.5" />
        </label>
        <label className="flex flex-col">
          ΔY (m)
          <input value={dy} onChange={(e) => setDy(e.target.value)} className="mt-0.5 w-24 rounded border border-[#cbd5e1] bg-white px-1.5 py-0.5" />
        </label>
        <label className="flex flex-col">
          ΔZ (m)
          <input value={dz} onChange={(e) => setDz(e.target.value)} className="mt-0.5 w-20 rounded border border-[#cbd5e1] bg-white px-1.5 py-0.5" />
        </label>
        <label className="flex flex-col">
          Base σE/σN/σZ
          <div className="mt-0.5 flex gap-1">
            <input value={baseSigE} onChange={(e) => setBaseSigE(e.target.value)} className="w-16 rounded border border-[#cbd5e1] bg-white px-1 py-0.5" />
            <input value={baseSigN} onChange={(e) => setBaseSigN(e.target.value)} className="w-16 rounded border border-[#cbd5e1] bg-white px-1 py-0.5" />
            <input value={baseSigZ} onChange={(e) => setBaseSigZ(e.target.value)} className="w-14 rounded border border-[#cbd5e1] bg-white px-1 py-0.5" />
          </div>
        </label>
        <label className="flex flex-col">
          Rover σE/σN/σZ
          <div className="mt-0.5 flex gap-1">
            <input value={roverSigE} onChange={(e) => setRoverSigE(e.target.value)} className="w-16 rounded border border-[#cbd5e1] bg-white px-1 py-0.5" />
            <input value={roverSigN} onChange={(e) => setRoverSigN(e.target.value)} className="w-16 rounded border border-[#cbd5e1] bg-white px-1 py-0.5" />
            <input value={roverSigZ} onChange={(e) => setRoverSigZ(e.target.value)} className="w-14 rounded border border-[#cbd5e1] bg-white px-1 py-0.5" />
          </div>
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded border border-[#cbd5e1] bg-white px-2.5 py-1.5 font-mono text-[10px] text-[#1e293b]">
        <span>σE final: <strong>{formatXY(sigE)} m</strong></span>
        <span>σN final: <strong>{formatXY(sigN)} m</strong></span>
        <span>σZ final: <strong>{formatZ(sigZ)} m</strong></span>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleApply}
          className="cursor-pointer rounded bg-[#264653] px-3 py-1 font-semibold text-white hover:bg-[#1d3540]"
        >
          Aplicar translação RTK (PPP IBGE)
        </button>
        <button
          type="button"
          onClick={handleReport}
          className="cursor-pointer rounded border border-[#264653] bg-white px-2.5 py-1 font-semibold text-[#264653] hover:bg-[#e6eff2]"
        >
          Baixar relatório RTK (.txt)
        </button>
      </div>
      <div className="font-mono text-[10px] text-[#334155]">{status}</div>
    </div>
  );
}

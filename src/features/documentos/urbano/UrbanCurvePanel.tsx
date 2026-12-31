"use client";

import { useState } from "react";
import { formatXY } from "@/lib/geo/format";

const toNum = (raw: string) => {
  const n = Number(raw.replace(",", "."));
  return Number.isFinite(n) ? n : 0;
};

export function UrbanCurvePanel() {
  const [pcCode, setPcCode] = useState("AKOP-U-P-0001");
  const [ptCode, setPtCode] = useState("AKOP-U-P-0002");
  const [radiusRaw, setRadiusRaw] = useState("9.0000");
  const [angleRaw, setAngleRaw] = useState("90.00");
  const [side, setSide] = useState<"direita" | "esquerda">("direita");
  const [copiedMsg, setCopiedMsg] = useState("");

  const r = Math.max(toNum(radiusRaw), 0);
  const deg = Math.min(Math.max(toNum(angleRaw), 0), 359.9999);
  const rad = (deg * Math.PI) / 180;
  const arcM = r * rad;
  const chordM = 2 * r * Math.sin(rad / 2);
  const tangentM = deg < 179.99 ? r * Math.tan(rad / 2) : 0;
  const sagittaM = r * (1 - Math.cos(rad / 2));

  const snippet =
    `do vértice ${pcCode} segue em curva de concordância à ${side}, ` +
    `com raio de ${formatXY(r)} m, ângulo central de ${deg.toFixed(2)}°, ` +
    `desenvolvimento de ${formatXY(arcM)} m, corda de ${formatXY(chordM)} m ` +
    `e tangente de ${formatXY(tangentM)} m até o vértice ${ptCode}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippet);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = snippet;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopiedMsg("Trecho em curva copiado.");
  };

  return (
    <div className="mb-3 space-y-2 rounded border border-[#cfd8e3] bg-[#f4f7fa] p-3 text-[11px]">
      <div className="flex flex-wrap items-end gap-2 font-mono">
        <strong className="self-center font-sans text-[#1f2933]">Esquina em Curva (Urbano):</strong>
        <label className="flex flex-col">
          PC (início)
          <input value={pcCode} onChange={(e) => setPcCode(e.target.value)} className="mt-0.5 w-28 rounded border border-[#cbd5e1] bg-white px-1.5 py-0.5" />
        </label>
        <label className="flex flex-col">
          PT (fim)
          <input value={ptCode} onChange={(e) => setPtCode(e.target.value)} className="mt-0.5 w-28 rounded border border-[#cbd5e1] bg-white px-1.5 py-0.5" />
        </label>
        <label className="flex flex-col">
          Raio R (m)
          <input value={radiusRaw} onChange={(e) => setRadiusRaw(e.target.value)} className="mt-0.5 w-24 rounded border border-[#cbd5e1] bg-white px-1.5 py-0.5" />
        </label>
        <label className="flex flex-col">
          Ângulo (°)
          <input value={angleRaw} onChange={(e) => setAngleRaw(e.target.value)} className="mt-0.5 w-20 rounded border border-[#cbd5e1] bg-white px-1.5 py-0.5" />
        </label>
        <label className="flex flex-col font-sans">
          Deflexão
          <select value={side} onChange={(e) => setSide(e.target.value as "direita" | "esquerda")} className="mt-0.5 rounded border border-[#cbd5e1] bg-white px-2 py-0.5">
            <option value="direita">À direita</option>
            <option value="esquerda">À esquerda</option>
          </select>
        </label>
        <button
          type="button"
          onClick={handleCopy}
          className="cursor-pointer rounded border border-[#264653] bg-white px-2.5 py-1 font-sans font-semibold text-[#264653] hover:bg-[#e6eff2]"
        >
          Copiar trecho
        </button>
        {copiedMsg && <span className="text-[10px] text-[#475569]">{copiedMsg}</span>}
      </div>

      <div className="flex flex-wrap gap-3 rounded border border-[#cbd5e1] bg-white px-2.5 py-1 font-mono text-[10px] text-[#1e293b]">
        <span>Desenvolvimento: <strong>{formatXY(arcM)} m</strong></span>
        <span>Corda: <strong>{formatXY(chordM)} m</strong></span>
        <span>Tangente: <strong>{formatXY(tangentM)} m</strong></span>
        <span>Flecha: <strong>{formatXY(sagittaM)} m</strong></span>
      </div>

      <input
        readOnly
        value={snippet}
        className="w-full rounded border border-[#cbd5e1] bg-white px-2 py-1 font-mono text-[10px] text-[#334155]"
      />
    </div>
  );
}
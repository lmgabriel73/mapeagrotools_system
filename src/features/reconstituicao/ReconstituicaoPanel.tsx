"use client";

import { useRef, useState } from "react";
import { useProjectStore } from "@/store";
import type { CoordPoint } from "@/store/types";
import {
  extractMemorialLegs,
  extractMemorialStartCoords,
  legsToReconstituicaoLines,
} from "@/lib/io/read-memorial";
import { extractTextFromDocx } from "@/lib/io/read-docx";
import { downloadTextFile } from "@/lib/io/write-txt-csv";
import {
  buildBowditchReport,
  computeTraverseClosure,
} from "@/features/reconstituicao/traverse.logic";

const DEFAULT_LEGS = [
  "90°00'00\" NE;150.0000;Matr. 14.210",
  "00°00'00\" SE;120.0000;Estrada Mun.",
  "270.0;150.0000;Matr. 9.845",
  "0.0;120.0000;Matr. 9.845",
].join("\n");

export function ReconstituicaoPanel() {
  const utmZone = useProjectStore((s) => s.utmZone);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const memorialRef = useRef<HTMLInputElement | null>(null);
  const [startCode, setStartCode] = useState("REC-M-0001");
  const [startX, setStartX] = useState("778240.0000");
  const [startY, setStartY] = useState("7348285.6200");
  const [startZ, setStartZ] = useState("842.150");
  const [legsText, setLegsText] = useState(DEFAULT_LEGS);
  const [useBowditch, setUseBowditch] = useState(true);
  const [status, setStatus] = useState(
    "Informe azimute ou rumo (NE/SE/SW/NW/SO/NO);distância (m);confrontante."
  );

  const closure = computeTraverseClosure(
    startX,
    startY,
    startZ,
    legsText,
    startCode,
    useBowditch
  );

  const handleApply = () => {
    const map: Record<string, CoordPoint> = {};
    for (const pt of closure.pts) map[pt.id] = pt;
    useProjectStore.setState({ points: map });
    setStatus(`${closure.pts.length} vértices reconstituídos.`);
  };

  const handleCopyBowditch = async () => {
    const header = "ORDEM\tVERTICE\tDIST_ACUM_M\tcE_M\tcN_M\tE_COMP\tN_COMP\tZ_M";
    const rows = closure.corrections.map((c, idx) =>
      [
        idx + 1,
        c.code,
        c.cumDist.toFixed(4),
        c.cE.toFixed(4),
        c.cN.toFixed(4),
        c.adjX.toFixed(4),
        c.adjY.toFixed(4),
        c.z.toFixed(3),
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
    setStatus(`Tabela Bowditch copiada (${closure.corrections.length} vértices).`);
  };
  const handleDownload = () => {
    const payload = JSON.stringify(
      { startCode, startX, startY, startZ, legs: legsText.split(/\r?\n/).filter(Boolean) },
      null,
      2
    );
    downloadTextFile("projeto.reconstituicao", payload, "application/json;charset=utf-8");
  };

  const handleOpen = async (file?: File) => {
    if (!file) return;
    try {
      const data = JSON.parse(await file.text()) as {
        startCode?: string;
        startX?: string | number;
        startY?: string | number;
        startZ?: string | number;
        legs?: string[];
      };
      if (data.startCode) setStartCode(String(data.startCode).trim().toUpperCase());
      if (data.startX !== undefined) setStartX(Number(String(data.startX).replace(",", ".")).toFixed(4));
      if (data.startY !== undefined) setStartY(Number(String(data.startY).replace(",", ".")).toFixed(4));
      if (data.startZ !== undefined) setStartZ(Number(String(data.startZ).replace(",", ".")).toFixed(3));
      if (Array.isArray(data.legs)) setLegsText(data.legs.join("\n"));
      setStatus(`Arquivo carregado: ${file.name}.`);
    } catch {
      setStatus(`Erro ao ler ${file.name}.`);
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleExtractMemorial = async (file?: File) => {
    if (!file) return;
    try {
      const rawText = file.name.toLowerCase().endsWith(".docx")
        ? await extractTextFromDocx(file)
        : await file.text();
      const start = extractMemorialStartCoords(rawText);
      if (start.code) setStartCode(start.code);
      if (start.x !== undefined) setStartX(start.x.toFixed(4));
      if (start.y !== undefined) setStartY(start.y.toFixed(4));
      if (start.z !== undefined) setStartZ(start.z.toFixed(3));
      const legs = extractMemorialLegs(rawText);
      if (legs.length === 0) {
        setStatus(`Nenhum trecho encontrado em ${file.name}.`);
        return;
      }
      setLegsText(legsToReconstituicaoLines(legs));
      setStatus(`${legs.length} trecho(s) extraído(s) de ${file.name}.`);
    } catch {
      setStatus(`Erro ao extrair memorial de ${file.name}.`);
    } finally {
      if (memorialRef.current) memorialRef.current.value = "";
    }
  };

  return (
    <div className="mb-3 space-y-2 rounded border border-[#cfd8e3] bg-[#f4f7fa] p-3 text-[11px]">
      <div className="flex flex-wrap gap-2 font-mono">
        <label className="flex flex-col">Vértice inicial<input value={startCode} onChange={(e) => setStartCode(e.target.value)} className="mt-0.5 w-32 rounded border border-[#cbd5e1] bg-white px-1.5 py-0.5" /></label>
        <label className="flex flex-col">E inicial (m)<input value={startX} onChange={(e) => setStartX(e.target.value)} className="mt-0.5 w-28 rounded border border-[#cbd5e1] bg-white px-1.5 py-0.5" /></label>
        <label className="flex flex-col">N inicial (m)<input value={startY} onChange={(e) => setStartY(e.target.value)} className="mt-0.5 w-32 rounded border border-[#cbd5e1] bg-white px-1.5 py-0.5" /></label>
        <label className="flex flex-col">Z inicial (m)<input value={startZ} onChange={(e) => setStartZ(e.target.value)} className="mt-0.5 w-24 rounded border border-[#cbd5e1] bg-white px-1.5 py-0.5" /></label>
      </div>
      <textarea rows={4} value={legsText} onChange={(e) => setLegsText(e.target.value)} className="w-full rounded border border-[#cbd5e1] bg-white p-1.5 font-mono text-[10.5px]" />
      <div className="flex flex-wrap items-center gap-3 rounded border border-[#cbd5e1] bg-white px-2.5 py-1.5 font-mono text-[10px] text-[#1e293b]">
        <span>Perímetro cam.: <strong>{closure.totalDist.toFixed(4)} m</strong></span>
        <span>ΔE: <strong>{closure.dE.toFixed(4)} m</strong></span>
        <span>ΔN: <strong>{closure.dN.toFixed(4)} m</strong></span>
        <span>Erro linear: <strong>{closure.linearErr.toFixed(4)} m</strong></span>
        <span>Precisão: <strong>{closure.ratio}</strong></span>
        <label className="ml-auto flex cursor-pointer items-center gap-1 font-sans text-[10.5px] font-medium"><input type="checkbox" checked={useBowditch} onChange={(e) => setUseBowditch(e.target.checked)} />Compensar erro (Bowditch)</label>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={handleApply} className="cursor-pointer rounded bg-[#264653] px-3 py-1 font-semibold text-white">Gerar poligonal no projeto</button>
        <button type="button" onClick={() => memorialRef.current?.click()} className="cursor-pointer rounded border border-[#1e9e54] bg-[#e6f6ec] px-2.5 py-1 font-semibold text-[#136c39]">Extrair de memorial (.txt/.docx)</button>
        <button type="button" onClick={handleCopyBowditch} className="cursor-pointer rounded border border-[#1e9e54] bg-white px-2.5 py-1 font-medium text-[#136c39]">Copiar Bowditch (TSV)</button>
        <button type="button" onClick={() => downloadTextFile("memorial-bowditch.txt", buildBowditchReport(closure, utmZone, useBowditch))} className="cursor-pointer rounded border border-[#264653] bg-white px-2.5 py-1 font-medium text-[#264653]">Relatório Bowditch (.txt)</button>
        <button type="button" onClick={handleDownload} className="cursor-pointer rounded border border-[#cbd5e1] bg-white px-2.5 py-1 font-medium">Salvar .reconstituicao</button>
        <button type="button" onClick={() => fileRef.current?.click()} className="cursor-pointer rounded border border-[#cbd5e1] bg-white px-2.5 py-1 font-medium">Abrir .reconstituicao</button>
        <input ref={memorialRef} type="file" accept=".txt,.md,.docx" onChange={(e) => handleExtractMemorial(e.target.files?.[0])} className="hidden" />
        <input ref={fileRef} type="file" accept=".reconstituicao,.json" onChange={(e) => handleOpen(e.target.files?.[0])} className="hidden" />
      </div>
      <div className="overflow-x-auto rounded border border-[#cbd5e1] bg-white font-mono text-[10px]">
        {closure.corrections.map((c, idx) => (
          <div key={`${c.code}-${idx}`} className="flex gap-3 border-b border-[#e6ebef] px-2 py-0.5 whitespace-nowrap last:border-b-0">
            <span>{idx + 1}. <strong>{c.code}</strong></span>
            <span>Dist: {c.cumDist.toFixed(4)}</span>
            <span>cE: {c.cE.toFixed(4)}</span>
            <span>cN: {c.cN.toFixed(4)}</span>
            <span>E: {c.adjX.toFixed(4)}</span>
            <span>N: {c.adjY.toFixed(4)}</span>
            <span>Z: {c.z.toFixed(3)}</span>
          </div>
        ))}
      </div>
      <div className="font-mono text-[10px] text-[#334155]">{status}</div>
    </div>
  );
}
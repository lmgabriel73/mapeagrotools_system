"use client";

import { useRef, useState } from "react";
import { useProjectStore } from "@/store";
import type { CoordPoint } from "@/store/types";
import { parseAngleOrBearingToAzimuth } from "@/lib/geo/bearing";
import { extractMemorialLegs, legsToReconstituicaoLines } from "@/lib/io/read-memorial";
import { downloadTextFile } from "@/lib/io/write-txt-csv";

const DEFAULT_LEGS = [
  "90°00'00\" NE;150.0000;Matr. 14.210",
  "00°00'00\" SE;120.0000;Estrada Mun.",
  "270.0;150.0000;Matr. 9.845",
  "0.0;120.0000;Matr. 9.845",
].join("\n");

export function ReconstituicaoPanel() {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const memorialRef = useRef<HTMLInputElement | null>(null);
  const [startX, setStartX] = useState("778240.0000");
  const [startY, setStartY] = useState("7348285.6200");
  const [startZ, setStartZ] = useState("842.150");
  const [legsText, setLegsText] = useState(DEFAULT_LEGS);
  const [status, setStatus] = useState(
    "Informe azimute ou rumo (NE/SE/SW/NW/SO/NO);distância (m);confrontante."
  );

  const computeTraverse = () => {
    const x0 = Number(startX.replace(",", ".")) || 0;
    const y0 = Number(startY.replace(",", ".")) || 0;
    const z0 = Number(startZ.replace(",", ".")) || 0;
    let x = x0;
    let y = y0;
    let totalDist = 0;

    const pts: CoordPoint[] = [
      { id: "rec-1", code: "REC-M-0001", x, y, z: z0, method: "PG9" },
    ];

    const lines = legsText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    lines.forEach((line, i) => {
      const [angRaw, distRaw, conf] = line.split(/[;\t,]/).map((c) => c.trim());
      const az = parseAngleOrBearingToAzimuth(angRaw ?? "");
      const dist = Number((distRaw ?? "").replace(",", "."));
      if (az === null || !Number.isFinite(dist) || dist <= 0) return;

      pts[pts.length - 1].confrontante = conf || undefined;
      const rad = (az * Math.PI) / 180;
      x += Math.sin(rad) * dist;
      y += Math.cos(rad) * dist;
      totalDist += dist;

      const seq = String(i + 2).padStart(4, "0");
      pts.push({
        id: `rec-${i + 2}`,
        code: `REC-P-${seq}`,
        x: Number(x.toFixed(4)),
        y: Number(y.toFixed(4)),
        z: Number(z0.toFixed(3)),
        method: "PG9",
      });
    });

    const dE = x - x0;
    const dN = y - y0;
    const linearErr = Math.hypot(dE, dN);
    const ratio = linearErr > 1e-6 ? `1:${Math.round(totalDist / linearErr)}` : "Exato (0)";

    return { pts, totalDist, dE, dN, linearErr, ratio };
  };

  const closure = computeTraverse();

  const handleApply = () => {
    const map: Record<string, CoordPoint> = {};
    for (const pt of closure.pts) map[pt.id] = pt;
    useProjectStore.setState({ points: map });
    setStatus(
      `${closure.pts.length} vértices reconstituídos e enviados ao estado compartilhado.`
    );
  };

  const handleDownload = () => {
    const payload = JSON.stringify(
      { startX, startY, startZ, legs: legsText.split(/\r?\n/).filter(Boolean) },
      null,
      2
    );
    downloadTextFile("projeto.reconstituicao", payload, "application/json;charset=utf-8");
  };

  const handleOpen = async (file?: File) => {
    if (!file) return;
    try {
      const data = JSON.parse(await file.text()) as {
        startX?: string | number;
        startY?: string | number;
        startZ?: string | number;
        legs?: string[];
      };
      if (data.startX !== undefined) {
        setStartX(Number(String(data.startX).replace(",", ".")).toFixed(4));
      }
      if (data.startY !== undefined) {
        setStartY(Number(String(data.startY).replace(",", ".")).toFixed(4));
      }
      if (data.startZ !== undefined) {
        setStartZ(Number(String(data.startZ).replace(",", ".")).toFixed(3));
      }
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
      const legs = extractMemorialLegs(await file.text());
      if (legs.length === 0) {
        setStatus(`Nenhum trecho de azimute/rumo e distância encontrado em ${file.name}.`);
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
        <label className="flex flex-col">
          E inicial (m)
          <input value={startX} onChange={(e) => setStartX(e.target.value)} className="mt-0.5 w-28 rounded border border-[#cbd5e1] bg-white px-1.5 py-0.5" />
        </label>
        <label className="flex flex-col">
          N inicial (m)
          <input value={startY} onChange={(e) => setStartY(e.target.value)} className="mt-0.5 w-32 rounded border border-[#cbd5e1] bg-white px-1.5 py-0.5" />
        </label>
        <label className="flex flex-col">
          Z inicial (m)
          <input value={startZ} onChange={(e) => setStartZ(e.target.value)} className="mt-0.5 w-24 rounded border border-[#cbd5e1] bg-white px-1.5 py-0.5" />
        </label>
      </div>
      <textarea
        rows={4}
        value={legsText}
        onChange={(e) => setLegsText(e.target.value)}
        className="w-full rounded border border-[#cbd5e1] bg-white p-1.5 font-mono text-[10.5px]"
      />
      <div className="flex flex-wrap gap-3 rounded border border-[#cbd5e1] bg-white px-2.5 py-1.5 font-mono text-[10px] text-[#1e293b]">
        <span>Perímetro cam.: <strong>{closure.totalDist.toFixed(4)} m</strong></span>
        <span>ΔE: <strong>{closure.dE.toFixed(4)} m</strong></span>
        <span>ΔN: <strong>{closure.dN.toFixed(4)} m</strong></span>
        <span>Erro linear: <strong>{closure.linearErr.toFixed(4)} m</strong></span>
        <span>Precisão: <strong>{closure.ratio}</strong></span>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleApply}
          className="cursor-pointer rounded bg-[#264653] px-3 py-1 font-semibold text-white hover:bg-[#1d3540]"
        >
          Gerar poligonal no projeto
        </button>
        <button
          type="button"
          onClick={() => memorialRef.current?.click()}
          className="cursor-pointer rounded border border-[#1e9e54] bg-[#e6f6ec] px-2.5 py-1 font-semibold text-[#136c39]"
        >
          Extrair de memorial (.txt)
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="cursor-pointer rounded border border-[#cbd5e1] bg-white px-2.5 py-1 font-medium text-[#1e293b] hover:bg-[#eef2f5]"
        >
          Salvar .reconstituicao
        </button>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="cursor-pointer rounded border border-[#cbd5e1] bg-white px-2.5 py-1 font-medium text-[#1e293b] hover:bg-[#eef2f5]"
        >
          Abrir .reconstituicao
        </button>
        <input
          ref={memorialRef}
          type="file"
          accept=".txt,.md"
          onChange={(e) => handleExtractMemorial(e.target.files?.[0])}
          className="hidden"
        />
        <input
          ref={fileRef}
          type="file"
          accept=".reconstituicao,.json"
          onChange={(e) => handleOpen(e.target.files?.[0])}
          className="hidden"
        />
      </div>
      <div className="font-mono text-[10px] text-[#334155]">{status}</div>
    </div>
  );
}

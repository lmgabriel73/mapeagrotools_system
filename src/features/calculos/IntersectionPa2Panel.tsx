"use client";

import { useState } from "react";
import { useProjectStore } from "@/store";
import type { CoordPoint } from "@/store/types";
import { formatXY, formatZ } from "@/lib/geo/format";
import {
  computeExtendOrTrimVertex,
  computeLineIntersectionPt8,
  computeParallelVertexPa2,
} from "@/features/calculos/virtual-geometry";

export function IntersectionPa2Panel() {
  const points = useProjectStore((s) => s.points);
  const list = Object.values(points);

  const [idA, setIdA] = useState("");
  const [idB, setIdB] = useState("");
  const [idC, setIdC] = useState("");
  const [idD, setIdD] = useState("");
  const [offsetM, setOffsetM] = useState("5.0000");
  const [status, setStatus] = useState(
    "Selecione os vértices dos alinhamentos para gerar PT8, PA2, Estender ou Aparar (TRIM)."
  );

  const pick = (id: string, fallbackIdx: number) =>
    list.find((p) => p.id === id) ?? list[fallbackIdx] ?? list[0];

  const ptA = pick(idA, 0);
  const ptB = pick(idB, 1);
  const ptC = pick(idC, 2);
  const ptD = pick(idD, 3);

  const addVirtualPoint = (
    prefix: "PT8" | "PA2",
    coords: { x: number; y: number; z: number } | null
  ) => {
    if (!coords) {
      setStatus(`Não foi possível calcular ${prefix} (retas paralelas ou inválidas).`);
      return;
    }
    const seq = String(list.length + 1).padStart(4, "0");
    const id = `${prefix.toLowerCase()}-${Date.now()}`;
    const code = `${prefix}-V-${seq}`;
    const next: CoordPoint = {
      id,
      code,
      x: coords.x,
      y: coords.y,
      z: coords.z,
      method: prefix,
    };
    useProjectStore.setState({ points: { ...points, [id]: next } });
    setStatus(
      `${code} criado: E ${formatXY(next.x)} m | N ${formatXY(next.y)} m | Z ${formatZ(next.z)} m.`
    );
  };

  const applyExtendOrTrim = (mode: "extend" | "trim") => {
    if (!ptA || !ptB || !ptC || !ptD) return;
    const hit = computeExtendOrTrimVertex(ptA, ptB, ptC, ptD, mode);
    if (!hit) {
      setStatus(
        mode === "extend"
          ? "O alinhamento AB não se estende além de B até a reta CD."
          : "O segmento AB não cruza internamente o segmento CD para aparar (TRIM)."
      );
      return;
    }
    const updated: CoordPoint = { ...ptB, x: hit.x, y: hit.y, z: hit.z };
    useProjectStore.setState({ points: { ...points, [ptB.id]: updated } });
    setStatus(
      `${mode === "extend" ? "Estendido" : "Aparado (TRIM)"} ${ptB.code}: E ${formatXY(hit.x)} m | N ${formatXY(hit.y)} m | Z ${formatZ(hit.z)} m.`
    );
  };

  if (list.length < 2) return null;

  return (
    <div className="mb-3 space-y-2 rounded border border-[#cfd8e3] bg-[#f4f7fa] p-3 text-[11px]">
      <div className="flex flex-wrap items-center gap-2 font-mono">
        <strong className="font-sans text-[#1f2933]">PT8 / PA2 / Estender / Aparar:</strong>
        <label className="flex items-center gap-1">
          A
          <select value={ptA?.id ?? ""} onChange={(e) => setIdA(e.target.value)} className="rounded border border-[#cbd5e1] bg-white px-1.5 py-0.5">
            {list.map((p) => <option key={p.id} value={p.id}>{p.code}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-1">
          B
          <select value={ptB?.id ?? ""} onChange={(e) => setIdB(e.target.value)} className="rounded border border-[#cbd5e1] bg-white px-1.5 py-0.5">
            {list.map((p) => <option key={p.id} value={p.id}>{p.code}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-1">
          C
          <select value={ptC?.id ?? ""} onChange={(e) => setIdC(e.target.value)} className="rounded border border-[#cbd5e1] bg-white px-1.5 py-0.5">
            {list.map((p) => <option key={p.id} value={p.id}>{p.code}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-1">
          D
          <select value={ptD?.id ?? ""} onChange={(e) => setIdD(e.target.value)} className="rounded border border-[#cbd5e1] bg-white px-1.5 py-0.5">
            {list.map((p) => <option key={p.id} value={p.id}>{p.code}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-1">
          Afast. PA2 (m)
          <input value={offsetM} onChange={(e) => setOffsetM(e.target.value)} className="w-20 rounded border border-[#cbd5e1] bg-white px-1.5 py-0.5" />
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() =>
            ptA && ptB && ptC && ptD &&
            addVirtualPoint("PT8", computeLineIntersectionPt8(ptA, ptB, ptC, ptD))
          }
          className="cursor-pointer rounded bg-[#264653] px-2.5 py-1 font-semibold text-white hover:bg-[#1d3540]"
        >
          Gerar interseção PT8 (AB × CD)
        </button>
        <button
          type="button"
          onClick={() =>
            ptA && ptB && ptC &&
            addVirtualPoint(
              "PA2",
              computeParallelVertexPa2(ptA, ptB, ptC, Number(offsetM.replace(",", ".")))
            )
          }
          className="cursor-pointer rounded border border-[#1e9e54] bg-white px-2.5 py-1 font-semibold text-[#136c39] hover:bg-[#e6f6ec]"
        >
          Gerar paralelo PA2 (base AB em C)
        </button>
        <button
          type="button"
          onClick={() => applyExtendOrTrim("extend")}
          className="cursor-pointer rounded border border-[#264653] bg-white px-2.5 py-1 font-semibold text-[#264653] hover:bg-[#e6eff2]"
        >
          Estender B até CD
        </button>
        <button
          type="button"
          onClick={() => applyExtendOrTrim("trim")}
          className="cursor-pointer rounded border border-[#264653] bg-white px-2.5 py-1 font-semibold text-[#264653] hover:bg-[#e6eff2]"
        >
          Aparar (TRIM) B em CD
        </button>
      </div>

      <div className="font-mono text-[10px] text-[#334155]">{status}</div>
    </div>
  );
}
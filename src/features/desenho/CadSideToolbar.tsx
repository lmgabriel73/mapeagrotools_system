"use client";

import { useEffect, useState } from "react";
import { useProjectStore } from "@/store";
import type { CoordPoint } from "@/store/types";
import {
  buildCirclePoints,
  buildOffsetPa1Points,
  buildRectanglePoints,
  clonePointsMap,
} from "@/features/desenho/cad-actions";

export function CadSideToolbar() {
  const points = useProjectStore((s) => s.points);
  const setActiveTool = useProjectStore((s) => s.setActiveTool);
  const [undoStack, setUndoStack] = useState<Array<Record<string, CoordPoint>>>([]);
  const [redoStack, setRedoStack] = useState<Array<Record<string, CoordPoint>>>([]);
  const [offsetDist, setOffsetDist] = useState("5.0000");
  const [msg, setMsg] = useState("Barra CAD pronta.");

  const commitPoints = (next: Record<string, CoordPoint>, label: string) => {
    setUndoStack((prev) => [...prev.slice(-19), clonePointsMap(points)]);
    setRedoStack([]);
    useProjectStore.setState({ points: next });
    setMsg(label);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((s) => [...s, clonePointsMap(points)]);
    useProjectStore.setState({ points: prev });
    setMsg("Ação desfeita (Ctrl+Z).");
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((s) => s.slice(0, -1));
    setUndoStack((s) => [...s, clonePointsMap(points)]);
    useProjectStore.setState({ points: next });
    setMsg("Ação refeita (Ctrl+Y).");
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key.toLowerCase() === "z") {
        e.preventDefault();
        handleUndo();
      } else if (e.ctrlKey && e.key.toLowerCase() === "y") {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const list = Object.values(points);
  const cx = list.length ? list.reduce((a, b) => a + b.x, 0) / list.length : 778240;
  const cy = list.length ? list.reduce((a, b) => a + b.y, 0) / list.length : 7348285.62;
  const cz = list[0]?.z ?? 842.15;

  return (
    <div className="mb-2 flex flex-wrap items-center gap-1.5 rounded border border-[#14532d] bg-[#1f6f43] px-2 py-1 text-[10.5px] text-white">
      <button type="button" onClick={() => setActiveTool("Selecionar")} className="cursor-pointer rounded bg-white/15 px-2 py-0.5 hover:bg-white/25">Selecionar</button>
      <button type="button" onClick={() => setActiveTool("Point")} className="cursor-pointer rounded bg-white/15 px-2 py-0.5 hover:bg-white/25">Point</button>
      <button type="button" onClick={() => setActiveTool("Polilinha")} className="cursor-pointer rounded bg-white/15 px-2 py-0.5 hover:bg-white/25">Polilinha</button>
      <button type="button" onClick={() => setActiveTool("Medida")} className="cursor-pointer rounded bg-white/15 px-2 py-0.5 hover:bg-white/25">Medida</button>
      <button type="button" onClick={() => commitPoints(buildRectanglePoints(cx, cy, cz), "Retângulo 80×50 m criado.")} className="cursor-pointer rounded bg-white/15 px-2 py-0.5 hover:bg-white/25">Retângulo</button>
      <button type="button" onClick={() => commitPoints(buildCirclePoints(cx, cy, cz), "Círculo R=30 m (12 vértices) criado.")} className="cursor-pointer rounded bg-white/15 px-2 py-0.5 hover:bg-white/25">Círculo</button>
      <input value={offsetDist} onChange={(e) => setOffsetDist(e.target.value)} className="w-16 rounded bg-white px-1.5 py-0.5 font-mono text-[10px] text-[#0f172a]" aria-label="Distância Offset PA1" />
      <button
        type="button"
        onClick={() => {
          const d = Number(offsetDist.replace(",", "."));
          const off = buildOffsetPa1Points(list, d);
          if (Object.keys(off).length === 0) return;
          commitPoints({ ...points, ...off }, `Offset PA1 (${d.toFixed(4)} m) adicionado.`);
        }}
        className="cursor-pointer rounded bg-white/20 px-2 py-0.5 font-semibold hover:bg-white/30"
      >
        Offset PA1
      </button>
      <button type="button" onClick={handleUndo} className="cursor-pointer rounded bg-white/15 px-2 py-0.5 hover:bg-white/25">Desfazer</button>
      <button type="button" onClick={handleRedo} className="cursor-pointer rounded bg-white/15 px-2 py-0.5 hover:bg-white/25">Refazer</button>
      <span className="ml-auto font-mono text-[10px] text-white/90">{msg}</span>
    </div>
  );
}
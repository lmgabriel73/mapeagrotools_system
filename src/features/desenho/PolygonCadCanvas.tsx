"use client";

import { useMemo, useRef, useState, type MouseEvent, type WheelEvent } from "react";
import { useProjectStore } from "@/store";
import type { CoordPoint } from "@/store/types";
import { BRAZIL_UTM_ZONES, type BrazilUtmZone } from "@/lib/geo/utm-to-latlon";
import { azimuthDegrees, computePolygonMetrics, formatDms } from "@/lib/geo/metrics";
import { formatXY, formatZ } from "@/lib/geo/format";
import { useEffect } from "react";
import { buildCirclePoints, buildOffsetPa1Points, buildRectanglePoints, clonePointsMap } from "@/features/desenho/cad-actions";
import type { CadActionType } from "@/features/desenho/cad-events";
import { VertexTableEditor } from "@/features/configuracoes/VertexTableEditor";

function niceStep(span: number): number {
  const raw = Math.max(span / 4, 1);
  const mag = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / mag;
  if (norm < 1.5) return 1 * mag;
  if (norm < 3.5) return 2 * mag;
  if (norm < 7.5) return 5 * mag;
  return 10 * mag;
}

export function PolygonCadCanvas() {
  const points = useProjectStore((s) => s.points);
  const utmZone = useProjectStore((s) => s.utmZone);
  const setUtmZone = useProjectStore((s) => s.setUtmZone);
  const activeTool = useProjectStore((s) => s.activeTool);
  const setActiveTool = useProjectStore((s) => s.setActiveTool);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [osnap, setOsnap] = useState(true);
  const [ortho, setOrtho] = useState(false);
  const [showExt, setShowExt] = useState(true);
  const [showProps, setShowProps] = useState(false);
  const [showVerts, setShowVerts] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const panDragRef = useRef<{ sx: number; sy: number; px: number; py: number } | null>(null);
  const [cursor, setCursor] = useState({ x: 778240, y: 7348285.62, z: 842.15 });
  const [measureA, setMeasureA] = useState<CoordPoint | null>(null);
  const [cmdLog, setCmdLog] = useState("Comando encerrado.");
  const [cmdInput, setCmdInput] = useState("");

  const list = Object.values(points);
  const { ordered, segments, areaM2, areaHa, perimeterM } = useMemo(
    () => computePolygonMetrics(list),
    [list]
  );

  const width = 920;
  const height = 540;
  const pad = 54;

  const bounds = useMemo(() => {
    const src = ordered.length > 0 ? ordered : list;
    if (src.length === 0) {
      return { minX: 778150, maxX: 778450, minY: 7348100, maxY: 7348350 };
    }
    const xs = src.map((p) => p.x);
    const ys = src.map((p) => p.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const dx = Math.max((maxX - minX) * 0.22, 20);
    const dy = Math.max((maxY - minY) * 0.22, 20);
    return { minX: minX - dx, maxX: maxX + dx, minY: minY - dy, maxY: maxY + dy };
  }, [ordered, list]);

  const baseScale = Math.min(
    (width - pad * 2) / Math.max(bounds.maxX - bounds.minX, 1),
    (height - pad * 2) / Math.max(bounds.maxY - bounds.minY, 1)
  );
  const scale = baseScale * zoom;
  const midX = (bounds.minX + bounds.maxX) / 2;
  const midY = (bounds.minY + bounds.maxY) / 2;

  const toScreen = (x: number, y: number) => ({
    sx: width / 2 + (x - midX) * scale + pan.x,
    sy: height / 2 - (y - midY) * scale + pan.y,
  });

  const toWorld = (sx: number, sy: number) => ({
    x: midX + (sx - width / 2 - pan.x) / scale,
    y: midY - (sy - height / 2 - pan.y) / scale,
  });

  const resolveSnap = (wx: number, wy: number) => {
    let x = wx;
    let y = wy;
    let z = ordered[0]?.z ?? 0;
    if (osnap) {
      let bestDist = 14 / scale;
      for (const pt of ordered) {
        const d = Math.hypot(pt.x - wx, pt.y - wy);
        if (d < bestDist) {
          bestDist = d;
          x = pt.x;
          y = pt.y;
          z = pt.z;
        }
      }
    }
    if (ortho && ordered.length > 0) {
      const ref = ordered[ordered.length - 1];
      if (Math.abs(x - ref.x) >= Math.abs(y - ref.y)) y = ref.y;
      else x = ref.x;
    }
    return { x, y, z };
  };

  const handleMouseDown = (e: MouseEvent<SVGSVGElement>) => {
    if (e.button !== 1 && e.button !== 2) return;
    e.preventDefault();
    panDragRef.current = { sx: e.clientX, sy: e.clientY, px: pan.x, py: pan.y };
  };

  const handleMouseUp = () => {
    panDragRef.current = null;
  };

  const handleMove = (e: MouseEvent<SVGSVGElement>) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    if (panDragRef.current) {
      const dx = ((e.clientX - panDragRef.current.sx) / rect.width) * width;
      const dy = ((e.clientY - panDragRef.current.sy) / rect.height) * height;
      setPan({ x: panDragRef.current.px + dx, y: panDragRef.current.py + dy });
      return;
    }
    const sx = ((e.clientX - rect.left) / rect.width) * width;
    const sy = ((e.clientY - rect.top) / rect.height) * height;
    const w = toWorld(sx, sy);
    setCursor(resolveSnap(w.x, w.y));
  };

  const handleCanvasClick = (e: MouseEvent<SVGSVGElement>) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const sx = ((e.clientX - rect.left) / rect.width) * width;
    const sy = ((e.clientY - rect.top) / rect.height) * height;
    const w = toWorld(sx, sy);
    const snap = resolveSnap(w.x, w.y);
    const tool = activeTool.toLowerCase();

    if (tool.includes("point") || tool.includes("linha") || tool.includes("polilinha")) {
      const seq = String(list.length + 1).padStart(4, "0");
      const id = `cad-${Date.now()}`;
      const code = `AKOP-P-${seq}`;
      const nextPt: CoordPoint = {
        id,
        code,
        x: Number(snap.x.toFixed(4)),
        y: Number(snap.y.toFixed(4)),
        z: Number(snap.z.toFixed(3)),
        method: "PA1",
      };
      useProjectStore.setState({ points: { ...points, [id]: nextPt } });
      setSelectedId(id);
      setCmdLog(`Ponto ${code}: E ${formatXY(nextPt.x)} | N ${formatXY(nextPt.y)}.`);
      return;
    }

    if (tool.includes("medida")) {
      const temp: CoordPoint = { id: "m", code: "M", x: snap.x, y: snap.y, z: snap.z };
      if (!measureA) {
        setMeasureA(temp);
        setCmdLog(`Medida 1º pt: E ${formatXY(temp.x)} | N ${formatXY(temp.y)}.`);
      } else {
        const dist = Math.hypot(temp.x - measureA.x, temp.y - measureA.y);
        const az = azimuthDegrees(measureA, temp);
        setCmdLog(`Dist = ${formatXY(dist)} m | Az = ${formatDms(az)}.`);
        setMeasureA(null);
      }
    }
  };

  const handleWheel = (e: WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    setZoom((z) => Math.min(Math.max(z * (e.deltaY < 0 ? 1.15 : 0.87), 0.25), 25));
  };

  const handleCommand = () => {
    const raw = cmdInput.trim();
    if (!raw) return;
    const upper = raw.toUpperCase();
    if (upper === "Z" || upper === "ZOOM" || upper === "REGEN") {
      setZoom(1);
      setPan({ x: 0, y: 0 });
      setCmdLog("Zoom estendido.");
    } else if (upper.includes(",")) {
      const [ex, ny, zz] = raw.split(",").map((v) => Number(v.trim()));
      if (Number.isFinite(ex) && Number.isFinite(ny)) {
        const id = `cmd-${Date.now()}`;
        const code = `AKOP-P-${String(list.length + 1).padStart(4, "0")}`;
        useProjectStore.setState({
          points: {
            ...points,
            [id]: { id, code, x: Number(ex.toFixed(4)), y: Number(ny.toFixed(4)), z: Number((zz || 0).toFixed(3)), method: "PA1" },
          },
        });
        setCmdLog(`Criado ${code}: E ${formatXY(ex)} | N ${formatXY(ny)}.`);
      }
    } else {
      setActiveTool(raw);
      setCmdLog(`Ferramenta: ${raw}`);
    }
    setCmdInput("");
  };

    const handleExportSvg = () => {
    const el = svgRef.current;
    if (!el) return;
    const clone = el.cloneNode(true) as SVGSVGElement;
    clone.setAttribute("xmlns", "http://w3.org");
    const svgText = new XMLSerializer().serializeToString(clone);
    const blob = new Blob([svgText], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vista-cad-sirgas-${utmZone}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    setCmdLog(`Vista exportada em vista-cad-sirgas-${utmZone}.svg.`);
  };

    const [hatchOn, setHatchOn] = useState(true);
  const undoRef = useRef<Array<Record<string, CoordPoint>>>([]);
  const redoRef = useRef<Array<Record<string, CoordPoint>>>([]);
  const clipRef = useRef<Record<string, CoordPoint> | null>(null);

  useEffect(() => {
    const pushUndo = (curr: Record<string, CoordPoint>) => {
      undoRef.current = [...undoRef.current.slice(-24), clonePointsMap(curr)];
      redoRef.current = [];
    };
    const onCadAction = (ev: Event) => {
      const action = (ev as CustomEvent<CadActionType>).detail;
      const curr = useProjectStore.getState().points;
      const arr = Object.values(curr);
      const cx = arr.length ? arr.reduce((a, b) => a + b.x, 0) / arr.length : 778240;
      const cy = arr.length ? arr.reduce((a, b) => a + b.y, 0) / arr.length : 7348285.62;
      const cz = arr[0]?.z ?? 842.15;

      if (action === "osnap-toggle") {
        setOsnap((v) => !v);
        setCmdLog("OSNAP alternado.");
      } else if (action === "zoom-ext" || action === "regen") {
        setZoom(1);
        setPan({ x: 0, y: 0 });
        setCmdLog("Zoom estendido e desenho regenerado.");
      } else if (action === "hachura") {
        setHatchOn((v) => !v);
        setCmdLog("Preenchimento (hachura) alternado.");
      } else if (action === "offset") {
        const off = buildOffsetPa1Points(arr, 5);
        if (Object.keys(off).length > 0) {
          pushUndo(curr);
          useProjectStore.setState({ points: { ...curr, ...off } });
          setCmdLog("Offset PA1 de 5.0000 m aplicado.");
        }
      } else if (action === "retangulo") {
        pushUndo(curr);
        useProjectStore.setState({ points: buildRectanglePoints(cx, cy, cz) });
        setCmdLog("Retângulo 80.0000 x 50.0000 m gerado.");
      } else if (action === "circulo") {
        pushUndo(curr);
        useProjectStore.setState({ points: buildCirclePoints(cx, cy, cz) });
        setCmdLog("Círculo R = 30.0000 m (12 vértices) gerado.");
      } else if (action === "copiar-original") {
        clipRef.current = clonePointsMap(curr);
        setCmdLog(`${arr.length} vértice(s) copiado(s) com coordenadas originais.`);
      } else if (action === "colar-original" && clipRef.current) {
        pushUndo(curr);
        useProjectStore.setState({ points: clonePointsMap(clipRef.current) });
        setCmdLog("Vértices colados nas coordenadas originais.");
      } else if (action === "salvar" || action === "salvar-como") {
        const blob = new Blob([JSON.stringify({ utmZone, points: curr }, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "projeto.geoflux";
        a.click();
        URL.revokeObjectURL(url);
        setCmdLog("Projeto salvo em projeto.geoflux.");
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key.toLowerCase() === "z" && undoRef.current.length > 0) {
        e.preventDefault();
        const curr = useProjectStore.getState().points;
        redoRef.current = [...redoRef.current, clonePointsMap(curr)];
        const prev = undoRef.current.pop()!;
        useProjectStore.setState({ points: prev });
        setCmdLog("Ação desfeita (Ctrl+Z).");
      } else if (e.ctrlKey && e.key.toLowerCase() === "y" && redoRef.current.length > 0) {
        e.preventDefault();
        const curr = useProjectStore.getState().points;
        undoRef.current = [...undoRef.current, clonePointsMap(curr)];
        const next = redoRef.current.pop()!;
        useProjectStore.setState({ points: next });
        setCmdLog("Ação refeita (Ctrl+Y).");
      }
    };
    window.addEventListener("mapeagro:cad-action", onCadAction);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mapeagro:cad-action", onCadAction);
      window.removeEventListener("keydown", onKey);
    };
  }, [utmZone]);

  const selectedPt = ordered.find((p) => p.id === selectedId) ?? null;
  const gridStep = niceStep((width - pad * 2) / scale);
  const wLeft = toWorld(0, height).x;
  const wRight = toWorld(width, 0).x;
  const wBottom = toWorld(0, height).y;
  const wTop = toWorld(width, 0).y;
  const xTicks: number[] = [];
  for (let gx = Math.ceil(wLeft / gridStep) * gridStep; gx <= wRight; gx += gridStep) xTicks.push(gx);
  const yTicks: number[] = [];
  for (let gy = Math.ceil(wBottom / gridStep) * gridStep; gy <= wTop; gy += gridStep) yTicks.push(gy);
  const polyPoints = ordered.map((p) => { const s = toScreen(p.x, p.y); return `${s.sx.toFixed(2)},${s.sy.toFixed(2)}`; }).join(" ");

  return (
    <div className="mb-3 overflow-hidden rounded border border-[#b8c4cf] bg-white text-[11px]">
            <div className="flex h-[calc(100vh-255px)] min-h-[380px]">
        <div className="flex shrink-0 flex-row select-none">
          <button
            type="button"
            onClick={() => {
              setShowProps((v) => !v);
              setShowVerts(false);
            }}
            title="Recolher ou expandir PROPRIEDADES"
            className={`flex w-6 cursor-pointer items-center justify-center border-r border-[#14532d] text-[10px] font-bold tracking-widest text-white ${showProps ? "bg-[#14532d]" : "bg-[#1e9e54] hover:bg-[#178244]"}`}
            style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
          >
            PROPRIEDADES
          </button>
          <button
            type="button"
            onClick={() => {
              setShowVerts((v) => !v);
              setShowProps(false);
            }}
            title="Recolher ou expandir VÉRTICES (+ Adicionar vértice)"
            className={`flex w-6 cursor-pointer items-center justify-center border-r border-[#14532d] text-[10px] font-bold tracking-widest text-white ${showVerts ? "bg-[#14532d]" : "bg-[#1e9e54] hover:bg-[#178244]"}`}
            style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
          >
            VÉRTICES
          </button>
        </div>
        {showVerts && (
          <aside className="h-[540px] w-80 shrink-0 overflow-x-auto overflow-y-scroll border-r border-[#cbd5e1] bg-[#f8fafc] p-2 text-[10.5px]">
            <div className="sticky top-0 z-10 mb-1.5 bg-[#1b3146] px-2 py-1 font-bold tracking-wide text-white">VÉRTICES</div>
            <VertexTableEditor />
          </aside>
        )}
        {showProps && (
          <aside className="h-[540px] w-80 shrink-0 overflow-x-auto overflow-y-scroll border-r border-[#cbd5e1] bg-[#f8fafc] p-2 text-[10.5px]">
            <div className="sticky top-0 z-10 mb-1.5 bg-[#1b3146] px-2 py-1 font-bold tracking-wide text-white">PROPRIEDADES</div>
            <div className="border-b border-[#cbd5e1] bg-[#2a4763] px-2.5 py-1 text-[10px] font-semibold text-white">▾ Propriedade da seleção</div>
            <div className="space-y-1.5 px-1 py-1 text-[10.5px] text-[#334155]">
              {selectedPt ? (
                <div className="space-y-1 font-mono text-[10.5px]">
                  <div className="font-sans text-[11px] font-bold text-[#0f172a]">{selectedPt.code}</div>
                  <div>E (X): {formatXY(selectedPt.x)} m</div>
                  <div>N (Y): {formatXY(selectedPt.y)} m</div>
                  <div>Z (h): {formatZ(selectedPt.z)} m</div>
                  <div>Método: {selectedPt.method || "-"}</div>
                  <div className="font-sans">Conf.: {selectedPt.confrontante || "-"}</div>
                </div>
              ) : (
                <p className="text-[10.5px] leading-snug text-[#64748b]">Nenhum objeto selecionado. Clique em um vértice.</p>
              )}
              <div className="mt-2 space-y-1 border-t border-[#e2e8f0] pt-2 font-mono text-[10.5px]">
                <div>Área: <strong>{formatXY(areaM2)} m²</strong></div>
                <div>Hectares: <strong>{formatXY(areaHa)} ha</strong></div>
                <div>Perímetro: <strong>{formatXY(perimeterM)} m</strong></div>
                                <div>Vértices: <strong>{ordered.length}</strong></div>
                {ordered[0] && (
                  <div>
                    Início (N/O): <strong>{ordered[0].code}</strong> (Z {formatZ(ordered[0].z)} m)
                  </div>
                )}
                {segments[0] && ordered[1] && (
                  <div>
                    1º lado: <strong>{ordered[0].code} → {ordered[1].code}</strong> | Az {formatDms(segments[0].azimuthDeg)} | Dist {formatXY(segments[0].distanceM)} m
                  </div>
                )}
              </div>
            </div>
          </aside>
        )}
        <div className="relative flex-1 bg-white">
          <svg ref={svgRef} viewBox={`0 0 ${width} ${height}`} onMouseDown={handleMouseDown} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp} onContextMenu={(e) => e.preventDefault()} onMouseMove={handleMove} onClick={handleCanvasClick} onWheel={handleWheel} className="block h-full w-full cursor-crosshair bg-white select-none">
            {xTicks.map((gx) => {
              const { sx } = toScreen(gx, midY);
              return (
                <g key={`gx-${gx}`}>
                  <line x1={sx} y1={0} x2={sx} y2={height} stroke="#e2e8f0" strokeWidth="1" />
                  <text x={sx + 4} y={height - 10} fill="#64748b" fontSize="9.5" fontFamily="monospace" transform={`rotate(-90 ${sx + 4} ${height - 10})`}>E {formatXY(gx)} m</text>
                </g>
              );
            })}
            {yTicks.map((gy) => {
              const { sy } = toScreen(midX, gy);
              return <line key={`gy-${gy}`} x1={0} y1={sy} x2={width} y2={sy} stroke="#e2e8f0" strokeWidth="1" />;
            })}
            {ordered.length >= 3 && <polygon points={polyPoints} fill={hatchOn ? "rgba(30, 158, 84, 0.06)" : "none"} stroke="#334155" strokeWidth="1.4" />}
            {showExt && ordered.map((pt, i) => {
              const next = ordered[(i + 1) % ordered.length];
              if (!next || ordered.length < 2) return null;
              const a = toScreen(pt.x, pt.y);
              const b = toScreen(next.x, next.y);
              return <text key={`ext-${pt.id}`} x={(a.sx + b.sx) / 2} y={(a.sy + b.sy) / 2 - 4} fill="#475569" fontSize="9" fontFamily="monospace" textAnchor="middle">{formatXY(Math.hypot(next.x - pt.x, next.y - pt.y))} m</text>;
            })}
            {ordered.map((pt, idx) => {
              const { sx, sy } = toScreen(pt.x, pt.y);
              const isSel = pt.id === selectedId;
              return (
                <g key={pt.id} onClick={(ev) => { ev.stopPropagation(); setSelectedId(pt.id); setCmdLog(`Selecionado: ${pt.code}`); }} className="cursor-pointer">
                  <circle cx={sx} cy={sy} r={isSel ? 5 : 3.2} fill={idx === 0 ? "#d97706" : isSel ? "#1e9e54" : "#2563eb"} stroke="#ffffff" strokeWidth="1" />
                  <text x={sx + 6} y={sy - 4} fill="#1e293b" fontSize="9.5" fontFamily="monospace">{pt.code}</text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
      <div className="border-t border-[#cbd5e1] bg-[#eef2f5] px-2.5 py-1.5 font-mono text-[10px] text-[#334155]">
                <div className="mb-1.5 flex flex-wrap items-center gap-1.5 border-b border-[#cbd5e1] pb-1.5 font-sans text-[10.5px]">
          <button type="button" onClick={() => setOsnap((v) => !v)} className={`cursor-pointer rounded px-2 py-0.5 font-semibold ${osnap ? "bg-[#1e9e54] text-white" : "border border-[#cbd5e1] bg-white text-[#475569]"}`}>OSNAP</button>
          <button type="button" onClick={() => setOrtho((v) => !v)} className={`cursor-pointer rounded px-2 py-0.5 font-semibold ${ortho ? "bg-[#1e9e54] text-white" : "border border-[#cbd5e1] bg-white text-[#475569]"}`}>ORTHO</button>
          <button type="button" onClick={() => setShowExt((v) => !v)} className={`cursor-pointer rounded px-2 py-0.5 font-medium ${showExt ? "border border-[#1e9e54] bg-[#e6f6ec] text-[#136c39]" : "border border-[#cbd5e1] bg-white text-[#475569]"}`}>Extensão</button>
          <span className="rounded border border-[#cbd5e1] bg-white px-2 py-0.5 font-mono text-[#1e293b]">SIRGAS2000</span>
          <span className="text-[#475569]">UTM fuso:</span>
          <select value={utmZone} onChange={(e) => setUtmZone(e.target.value as BrazilUtmZone)} className="rounded border border-[#cbd5e1] bg-white px-1.5 py-0.5 font-mono">
            {BRAZIL_UTM_ZONES.map((z) => <option key={z} value={z}>{z}</option>)}
          </select>
          <button type="button" onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); setCmdLog("Zoom estendido."); }} className="ml-auto cursor-pointer rounded border border-[#cbd5e1] bg-white px-2 py-0.5 text-[#1e293b]">Zoom Extensão</button>
          <button type="button" onClick={handleExportSvg} className="cursor-pointer rounded border border-[#264653] bg-white px-2 py-0.5 font-medium text-[#264653]">Exportar vista (.svg)</button>
        </div>
        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
          <span>LINHA DE COMANDO: <strong>{activeTool}</strong> — {cmdLog}</span>
          <span>E: {formatXY(cursor.x)} | N: {formatXY(cursor.y)} | Z: {formatZ(cursor.z)}</span>
        </div>
        <div className="flex items-center gap-2">
          <span>Comando:</span>
          <input value={cmdInput} onChange={(e) => setCmdInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleCommand()} placeholder="Digite E,N,Z para inserir vértice ou ZOOM / REGEN" className="flex-1 rounded border border-[#cbd5e1] bg-white px-2 py-0.5 text-[10.5px] text-[#0f172a]" />
        </div>
      </div>
    </div>
  );
}
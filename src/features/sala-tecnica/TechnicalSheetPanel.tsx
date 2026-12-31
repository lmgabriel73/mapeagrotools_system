"use client";

import { useState } from "react";
import { useProjectStore } from "@/store";
import { computePolygonMetrics } from "@/lib/geo/metrics";
import { formatXY, formatZ } from "@/lib/geo/format";
import { downloadTextFile } from "@/lib/io/write-txt-csv";

export function TechnicalSheetPanel() {
  const points = useProjectStore((s) => s.points);
  const [gridMode, setGridMode] = useState<"grade" | "cruzes">("cruzes");
  const { ordered, areaM2, areaHa, perimeterM } = computePolygonMetrics(
    Object.values(points)
  );

  if (ordered.length < 3) {
    return (
      <div className="mb-3 rounded border border-[#d7dde3] bg-[#f8fafc] p-3 text-[11px]">
        Adicione ao menos 3 vértices para montar a prancha técnica.
      </div>
    );
  }

  const xs = ordered.map((p) => p.x);
  const ys = ordered.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const spanX = Math.max(maxX - minX, 1);
  const spanY = Math.max(maxY - minY, 1);

  const mapW = 460;
  const mapH = 260;
  const pad = 34;
  const scale = Math.min((mapW - pad * 2) / spanX, (mapH - pad * 2) / spanY);
  const toSvg = (x: number, y: number) => ({
    sx: 16 + pad + (x - minX) * scale + (mapW - pad * 2 - spanX * scale) / 2,
    sy: 16 + mapH - (pad + (y - minY) * scale + (mapH - pad * 2 - spanY * scale) / 2),
  });

  const pts = ordered.map((p) => ({ p, ...toSvg(p.x, p.y) }));
  const poly = pts.map((v) => `${v.sx.toFixed(1)},${v.sy.toFixed(1)}`).join(" ");
  const ticks = [0.2, 0.5, 0.8];

  const gridLines = ticks.flatMap((tx) => {
    const gx = 16 + mapW * tx;
    return ticks.map((ty) => {
      const gy = 16 + mapH * ty;
      return gridMode === "grade"
        ? `<line x1="${gx}" y1="16" x2="${gx}" y2="${16 + mapH}" stroke="#cbd5e1" stroke-width="0.6" /><line x1="16" y1="${gy}" x2="${16 + mapW}" y2="${gy}" stroke="#cbd5e1" stroke-width="0.6" />`
        : `<path d="M${gx - 5},${gy} L${gx + 5},${gy} M${gx},${gy - 5} L${gx},${gy + 5}" stroke="#64748b" stroke-width="0.9" />`;
    });
  });

  const rowsSvg = ordered.slice(0, 10).map(
    (p, idx) =>
      `<text x="492" y="${72 + idx * 14}" font-size="8.2" font-family="monospace" fill="#1e293b">${idx + 1}. ${p.code}  ${formatXY(p.x)}  ${formatXY(p.y)}  ${formatZ(p.z)}</text>`
  );

  const svgDoc = `<svg xmlns="http://w3.org" viewBox="0 0 760 292" width="760" height="292">
  <rect x="0" y="0" width="760" height="292" fill="#ffffff" />
  <rect x="8" y="8" width="744" height="276" fill="none" stroke="#1e293b" stroke-width="1.5" />
  <rect x="16" y="16" width="${mapW}" height="${mapH}" fill="#f8fafc" stroke="#334155" stroke-width="1" />
  ${gridLines.join("\n  ")}
  <polygon points="${poly}" fill="rgba(30,158,84,0.14)" stroke="#15803d" stroke-width="1.8" />
  ${pts.map((v, i) => `<circle cx="${v.sx.toFixed(1)}" cy="${v.sy.toFixed(1)}" r="3.2" fill="${i === 0 ? "#d97706" : "#0369a1"}" /><text x="${(v.sx + 5).toFixed(1)}" y="${(v.sy - 4).toFixed(1)}" font-size="8" font-family="monospace" fill="#0f172a">${i + 1}.${v.p.code}</text>`).join("\n  ")}
  <g transform="translate(448,44)">
    <polygon points="0,-16 5,4 0,0 -5,4" fill="#1e293b" />
    <text x="0" y="-19" text-anchor="middle" font-size="9" font-weight="bold" fill="#1e293b">N</text>
  </g>
  <text x="492" y="32" font-size="10" font-weight="bold" fill="#0f172a">MapeagroTools — SIRGAS 2000</text>
  <text x="492" y="46" font-size="8.2" font-family="monospace" fill="#334155">Área: ${formatXY(areaM2)} m² (${formatXY(areaHa)} ha) | Per.: ${formatXY(perimeterM)} m</text>
  <text x="492" y="59" font-size="8" font-weight="bold" font-family="monospace" fill="#475569">VÉRTICE        E (4 dec.)   N (4 dec.)    Z (3)</text>
  ${rowsSvg.join("\n  ")}
</svg>`;

  return (
    <div className="mb-3 space-y-2 rounded border border-[#cfd8e3] bg-[#f4f7fa] p-3 text-[11px]">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setGridMode(gridMode === "cruzes" ? "grade" : "cruzes")}
          className="cursor-pointer rounded border border-[#cbd5e1] bg-white px-2.5 py-1 font-medium text-[#1e293b]"
        >
          Malha: {gridMode === "cruzes" ? "Cruzes" : "Grade contínua"}
        </button>
        <button
          type="button"
          onClick={() => downloadTextFile("prancha-mapeagrotools.svg", svgDoc, "image/svg+xml;charset=utf-8")}
          className="cursor-pointer rounded bg-[#1e9e54] px-2.5 py-1 font-semibold text-white hover:bg-[#178244]"
        >
          Baixar prancha (.svg)
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="cursor-pointer rounded bg-[#264653] px-2.5 py-1 font-semibold text-white hover:bg-[#1d3540]"
        >
          Imprimir / Salvar PDF
        </button>
      </div>
      <div
        className="overflow-x-auto rounded border border-[#cbd5e1] bg-white p-1"
        dangerouslySetInnerHTML={{ __html: svgDoc }}
      />
    </div>
  );
}


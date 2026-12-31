"use client";

import { useState } from "react";
import { useProjectStore } from "@/store";
import { normalizePolygon } from "@/lib/geo/normalize-polygon";
import { formatXY, formatZ } from "@/lib/geo/format";

export function PolygonCadCanvas() {
  const points = useProjectStore((s) => s.points);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const ordered = normalizePolygon(Object.values(points));

  if (ordered.length < 3) {
    return (
      <div className="mb-3 rounded border border-[#d7dde3] bg-[#14191f] p-4 font-mono text-[11px] text-[#9aa5b1]">
        Adicione ao menos 3 vértices para visualizar o perímetro CAD.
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

  const width = 680;
  const height = 270;
  const pad = 42;
  const scale = Math.min((width - pad * 2) / spanX, (height - pad * 2) / spanY);

  const toScreen = (x: number, y: number) => ({
    sx: pad + (x - minX) * scale + (width - pad * 2 - spanX * scale) / 2,
    sy: height - (pad + (y - minY) * scale + (height - pad * 2 - spanY * scale) / 2),
  });

  const screenPts = ordered.map((pt) => ({ pt, ...toScreen(pt.x, pt.y) }));
  const polyPoints = screenPts.map((s) => `${s.sx.toFixed(1)},${s.sy.toFixed(1)}`).join(" ");
  const active = screenPts.find((s) => s.pt.id === selectedId) ?? screenPts[0];

  return (
    <div className="mb-3 rounded border border-[#1f2933] bg-[#11161c] p-2.5 text-[#e5e9ed]">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-[250px] w-full rounded bg-[#0d1117]">
        <polygon
          points={polyPoints}
          fill="rgba(30, 158, 84, 0.16)"
          stroke="#2dd477"
          strokeWidth="2"
        />
        {screenPts.map(({ pt, sx, sy }, idx) => {
          const isStart = idx === 0;
          const isSel = active.pt.id === pt.id;
          return (
            <g key={pt.id} onClick={() => setSelectedId(pt.id)} className="cursor-pointer">
              <circle
                cx={sx}
                cy={sy}
                r={isSel ? 6 : 4.5}
                fill={isStart ? "#f59e0b" : "#38bdf8"}
                stroke="#0d1117"
                strokeWidth="1.5"
              />
              <text x={sx + 8} y={sy - 6} fill="#e5e9ed" fontSize="10" fontFamily="monospace">
                {idx + 1}. {pt.code}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="mt-2 flex flex-wrap justify-between gap-2 font-mono text-[10.5px] text-[#9aa5b1]">
        <span>
          Laranja: 1º vértice (mais ao norte/oeste) | Sentido horário
        </span>
        <span className="text-[#e5e9ed]">
          {active.pt.code}: E {formatXY(active.pt.x)} | N {formatXY(active.pt.y)} | Z {formatZ(active.pt.z)}
        </span>
      </div>
    </div>
  );
}

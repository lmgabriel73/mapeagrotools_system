import type { CoordPoint } from "@/store/types";
import type { SegmentMetric } from "@/lib/geo/metrics";
import { formatXY } from "@/lib/geo/format";

export function buildAnuenciaCroquiSvg(
  ordered: CoordPoint[],
  segments: SegmentMetric[],
  activeConf: string,
  utmZone: string
): string {
  const width = 560;
  const height = 220;
  const pad = 34;

  if (ordered.length < 3 || !activeConf) {
    return `<svg xmlns="http://w3.org" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"></svg>`;
  }

  const xs = ordered.map((p) => p.x);
  const ys = ordered.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const scale = Math.min(
    (width - pad * 2) / Math.max(maxX - minX, 1),
    (height - pad * 2) / Math.max(maxY - minY, 1)
  );
  const midX = (minX + maxX) / 2;
  const midY = (minY + maxY) / 2;

  const project = (p: CoordPoint) => ({
    x: Number((width / 2 + (p.x - midX) * scale).toFixed(2)),
    y: Number((height / 2 - (p.y - midY) * scale).toFixed(2)),
  });

  const polyPts = ordered
    .map((p) => {
      const s = project(p);
      return `${s.x},${s.y}`;
    })
    .join(" ");

  const highlighted = ordered
    .map((pt, i) => ({ pt, next: ordered[(i + 1) % ordered.length], seg: segments[i] }))
    .filter(({ seg }) => seg.confrontante.trim() === activeConf)
    .map(({ pt, next, seg }) => {
      const a = project(pt);
      const b = project(next);
      const mx = ((a.x + b.x) / 2).toFixed(2);
      const my = ((a.y + b.y) / 2 - 5).toFixed(2);
      return (
        `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#1e9e54" stroke-width="3.2" />` +
        `<text x="${mx}" y="${my}" fill="#136c39" font-size="9" font-family="monospace" text-anchor="middle">${formatXY(seg.distanceM)} m</text>`
      );
    })
    .join("");

  const labels = ordered
    .map((pt, idx) => {
      const s = project(pt);
      const color = idx === 0 ? "#d97706" : "#1e293b";
      return (
        `<circle cx="${s.x}" cy="${s.y}" r="3" fill="${color}" />` +
        `<text x="${(s.x + 5).toFixed(2)}" y="${(s.y - 4).toFixed(2)}" fill="#0f172a" font-size="8.5" font-family="monospace">${pt.code}</text>`
      );
    })
    .join("");

  const safeConf = activeConf.replace(/[<>&"]/g, "");
  return (
    `<svg xmlns="http://w3.org" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
    `<rect width="${width}" height="${height}" fill="#ffffff" stroke="#cbd5e1" />` +
    `<text x="12" y="16" fill="#334155" font-size="9.5" font-family="monospace">CROQUI DE ANUÊNCIA — ${safeConf} (SIRGAS 2000 / UTM ${utmZone})</text>` +
    `<polygon points="${polyPts}" fill="rgba(148,163,184,0.08)" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="4 3" />` +
    highlighted +
    labels +
    `</svg>`
  );
}
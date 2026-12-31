import type { CoordPoint } from "@/store/types";
import { parseAngleOrBearingToAzimuth } from "@/lib/geo/bearing";

export interface TraverseClosureResult {
  pts: CoordPoint[];
  totalDist: number;
  dE: number;
  dN: number;
  linearErr: number;
  ratio: string;
}

export function computeTraverseClosure(
  startX: string,
  startY: string,
  startZ: string,
  legsText: string,
  startCode = "REC-M-0001",
  applyBowditch = false
): TraverseClosureResult {
  const x0 = Number(startX.replace(",", ".")) || 0;
  const y0 = Number(startY.replace(",", ".")) || 0;
  const z0 = Number(startZ.replace(",", ".")) || 0;
  const firstCode = startCode.trim().toUpperCase() || "REC-M-0001";
  let x = x0;
  let y = y0;
  let totalDist = 0;

  const rawEntries: Array<{ pt: CoordPoint; cumDist: number }> = [
    {
      pt: { id: "rec-1", code: firstCode, x, y, z: z0, method: "PG9" },
      cumDist: 0,
    },
  ];

  const lines = legsText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  lines.forEach((line, i) => {
    const [angRaw, distRaw, conf, toRaw] = line.split(/[;\t,]/).map((c) => c.trim());
    const az = parseAngleOrBearingToAzimuth(angRaw ?? "");
    const dist = Number((distRaw ?? "").replace(",", "."));
    if (az === null || !Number.isFinite(dist) || dist <= 0) return;

    rawEntries[rawEntries.length - 1].pt.confrontante = conf || undefined;
    const rad = (az * Math.PI) / 180;
    x += Math.sin(rad) * dist;
    y += Math.cos(rad) * dist;
    totalDist += dist;

    const toCode = toRaw?.trim().toUpperCase();
    const isClosingStart = i === lines.length - 1 && toCode === firstCode;
    if (isClosingStart) return;

    const seq = String(i + 2).padStart(4, "0");
    rawEntries.push({
      pt: {
        id: `rec-${i + 2}`,
        code: toCode || `REC-P-${seq}`,
        x,
        y,
        z: z0,
        method: "PG9",
      },
      cumDist: totalDist,
    });
  });

  const dE = x - x0;
  const dN = y - y0;
  const linearErr = Math.hypot(dE, dN);
  const ratio = linearErr > 1e-6 ? `1:${Math.round(totalDist / linearErr)}` : "Exato (0)";

  const pts: CoordPoint[] = rawEntries.map(({ pt, cumDist }) => {
    const weight = applyBowditch && totalDist > 0 ? cumDist / totalDist : 0;
    const adjX = pt.x - dE * weight;
    const adjY = pt.y - dN * weight;
    return {
      ...pt,
      x: Number(adjX.toFixed(4)),
      y: Number(adjY.toFixed(4)),
      z: Number(pt.z.toFixed(3)),
    };
  });

  return { pts, totalDist, dE, dN, linearErr, ratio };
}

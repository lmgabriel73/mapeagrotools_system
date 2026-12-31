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
  startCode = "REC-M-0001"
): TraverseClosureResult {
  const x0 = Number(startX.replace(",", ".")) || 0;
  const y0 = Number(startY.replace(",", ".")) || 0;
  const z0 = Number(startZ.replace(",", ".")) || 0;
  const firstCode = startCode.trim().toUpperCase() || "REC-M-0001";
  let x = x0;
  let y = y0;
  let totalDist = 0;

  const pts: CoordPoint[] = [
    { id: "rec-1", code: firstCode, x, y, z: z0, method: "PG9" },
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

    pts[pts.length - 1].confrontante = conf || undefined;
    const rad = (az * Math.PI) / 180;
    x += Math.sin(rad) * dist;
    y += Math.cos(rad) * dist;
    totalDist += dist;

    const toCode = toRaw?.trim().toUpperCase();
    const isClosingStart = i === lines.length - 1 && toCode === firstCode;
    if (isClosingStart) return;

    const seq = String(i + 2).padStart(4, "0");
    pts.push({
      id: `rec-${i + 2}`,
      code: toCode || `REC-P-${seq}`,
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
}

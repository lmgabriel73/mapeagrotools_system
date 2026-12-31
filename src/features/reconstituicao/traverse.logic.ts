import type { CoordPoint } from "@/store/types";
import { parseAngleOrBearingToAzimuth } from "@/lib/geo/bearing";

export interface BowditchVertexCorrection {
  code: string;
  cumDist: number;
  cE: number;
  cN: number;
  rawX: number;
  rawY: number;
  adjX: number;
  adjY: number;
  z: number;
}

export interface TraverseClosureResult {
  pts: CoordPoint[];
  corrections: BowditchVertexCorrection[];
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

  const corrections: BowditchVertexCorrection[] = [];
  const pts: CoordPoint[] = rawEntries.map(({ pt, cumDist }) => {
    const weight = applyBowditch && totalDist > 0 ? cumDist / totalDist : 0;
    const cE = -dE * weight;
    const cN = -dN * weight;
    const adjX = Number((pt.x + cE).toFixed(4));
    const adjY = Number((pt.y + cN).toFixed(4));
    const zFixed = Number(pt.z.toFixed(3));

    corrections.push({
      code: pt.code,
      cumDist,
      cE,
      cN,
      rawX: pt.x,
      rawY: pt.y,
      adjX,
      adjY,
      z: zFixed,
    });

    return { ...pt, x: adjX, y: adjY, z: zFixed };
  });

  return { pts, corrections, totalDist, dE, dN, linearErr, ratio };
}

export function buildBowditchReport(
  result: TraverseClosureResult,
  utmZone: string,
  bowditchApplied: boolean
): string {
  const header = [
    "MEMORIAL DE COMPENSAÇÃO BOWDITCH — RECONSTITUIÇÃO",
    `Sistema: SIRGAS 2000 / UTM Fuso ${utmZone}`,
    `Compensação aplicada: ${bowditchApplied ? "Sim (proporcional à distância acumulada)" : "Não (coordenadas brutas)"}`,
    `Perímetro caminhado: ${result.totalDist.toFixed(4)} m`,
    `Erro bruto: ΔE = ${result.dE.toFixed(4)} m | ΔN = ${result.dN.toFixed(4)} m | Erro linear = ${result.linearErr.toFixed(4)} m | Precisão = ${result.ratio}`,
    "",
    "ORDEM\tVERTICE\tDIST_ACUM_M\tcE_M\tcN_M\tE_BRUTO\tN_BRUTO\tE_COMPENSADO\tN_COMPENSADO\tZ_M",
  ];

  const rows = result.corrections.map((c, idx) =>
    [
      idx + 1,
      c.code,
      c.cumDist.toFixed(4),
      c.cE.toFixed(4),
      c.cN.toFixed(4),
      c.rawX.toFixed(4),
      c.rawY.toFixed(4),
      c.adjX.toFixed(4),
      c.adjY.toFixed(4),
      c.z.toFixed(3),
    ].join("\t")
  );

  return [...header, ...rows].join("\r\n");
}

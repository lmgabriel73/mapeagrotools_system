import type { CoordPoint } from "@/store/types";
import { normalizePolygon } from "@/lib/geo/normalize-polygon";

function stripClosing(rawPts: Array<{ x: number; y: number; z: number }>) {
  if (rawPts.length < 2) return rawPts;
  const first = rawPts[0];
  const last = rawPts[rawPts.length - 1];
  const same = Math.abs(first.x - last.x) < 1e-4 && Math.abs(first.y - last.y) < 1e-4;
  return same ? rawPts.slice(0, -1) : rawPts;
}

export function parseDxfVertices(raw: string): CoordPoint[] {
  const lines = raw.split(/\r?\n/).map((l) => l.trim());
  const pairs: Array<[number, string]> = [];
  for (let i = 0; i + 1 < lines.length; i += 2) {
    const code = Number(lines[i]);
    if (Number.isFinite(code)) pairs.push([code, lines[i + 1]]);
  }

  const collected: Array<{ x: number; y: number; z: number }> = [];
  let entity = "";
  let cur: { x?: number; y?: number; z?: number } | null = null;
  let lwElev = 0;

  const flushVertex = () => {
    if (cur && cur.x !== undefined && cur.y !== undefined) {
      collected.push({ x: cur.x, y: cur.y, z: cur.z ?? lwElev });
    }
    cur = null;
  };

  for (const [code, val] of pairs) {
    if (code === 0) {
      flushVertex();
      entity = val.toUpperCase();
      lwElev = 0;
      continue;
    }

    if (entity === "VERTEX") {
      if (!cur) cur = {};
      if (code === 10) cur.x = Number(val);
      if (code === 20) cur.y = Number(val);
      if (code === 30) cur.z = Number(val);
    } else if (entity === "LWPOLYLINE") {
      if (code === 38) lwElev = Number(val) || 0;
      if (code === 10) {
        flushVertex();
        cur = { x: Number(val), z: lwElev };
      } else if (code === 20 && cur) {
        cur.y = Number(val);
      }
    }
  }
  flushVertex();

  const valid = stripClosing(
    collected.filter((p) => [p.x, p.y, p.z].every(Number.isFinite))
  );

  const pts: CoordPoint[] = valid.map((p, idx) => {
    const seq = String(idx + 1).padStart(4, "0");
    return {
      id: `dxf-${idx + 1}`,
      code: `DXF-P-${seq}`,
      x: Number(p.x.toFixed(4)),
      y: Number(p.y.toFixed(4)),
      z: Number(p.z.toFixed(3)),
      method: "PG9",
    };
  });

  return normalizePolygon(pts);
}

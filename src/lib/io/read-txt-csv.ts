import type { CoordPoint } from "@/store/types";

export function parseVerticesText(raw: string): CoordPoint[] {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const result: CoordPoint[] = [];
  for (let i = 0; i < lines.length; i++) {
    const cols = lines[i].split(/[;\t,]/).map((c) => c.trim());
    if (cols.length < 4) continue;
    const x = Number(cols[1].replace(",", "."));
    const y = Number(cols[2].replace(",", "."));
    const z = Number(cols[3].replace(",", "."));
    if (![x, y, z].every(Number.isFinite)) continue;

    result.push({
      id: `imp-${i + 1}-${cols[0]}`,
      code: cols[0],
      x,
      y,
      z,
      method: cols[4] || undefined,
      confrontante: cols[5] || undefined,
    });
  }
  return result;
}

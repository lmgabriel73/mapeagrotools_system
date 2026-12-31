import type { CoordPoint } from "@/store/types";
import { normalizePolygon } from "@/lib/geo/normalize-polygon";

function extractTag(tokens: string[], prefix: string): string | undefined {
  const hit = tokens.find((t) => t.toUpperCase().startsWith(prefix));
  return hit ? hit.slice(prefix.length).trim() : undefined;
}

export function parseRw5Vertices(raw: string): CoordPoint[] {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const collected: CoordPoint[] = [];
  for (const line of lines) {
    const tokens = line.split(",").map((t) => t.trim());
    const rec = (tokens[0] ?? "").toUpperCase();
    if (rec !== "SP" && rec !== "GPS") continue;

    const pn = extractTag(tokens, "PN");
    const nRaw = extractTag(tokens, "N ");
    const eRaw = extractTag(tokens, "E ");
    const elRaw = extractTag(tokens, "EL");
    const desc = extractTag(tokens, "--");

    const y = Number((nRaw ?? "").replace(",", "."));
    const x = Number((eRaw ?? "").replace(",", "."));
    const z = Number((elRaw ?? "0").replace(",", "."));
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;

    const seq = String(collected.length + 1).padStart(4, "0");
    collected.push({
      id: `rw5-${collected.length + 1}`,
      code: pn || `RW5-P-${seq}`,
      x: Number(x.toFixed(4)),
      y: Number(y.toFixed(4)),
      z: Number((Number.isFinite(z) ? z : 0).toFixed(3)),
      method: rec === "GPS" ? "PG6" : "PG1",
      confrontante: desc || undefined,
    });
  }

  return normalizePolygon(collected);
}

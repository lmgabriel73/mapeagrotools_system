import { parseAngleOrBearingToAzimuth } from "@/lib/geo/bearing";

export interface ExtractedLeg {
  angleRaw: string;
  azimuthDeg: number;
  distanceM: number;
  confrontante: string;
  toCode?: string;
}

export interface MemorialStartCoords {
  code?: string;
  x?: number;
  y?: number;
  z?: number;
}

function parseLocaleNumber(raw: string): number {
  const cleaned = raw.trim();
  const normalized = cleaned.includes(",")
    ? cleaned.replace(/\./g, "").replace(",", ".")
    : cleaned;
  return Number(normalized);
}

export function extractMemorialStartCoords(rawText: string): MemorialStartCoords {
  const flat = rawText.replace(/\r?\n/g, " ").replace(/\s+/g, " ");
  const opening = flat.slice(0, 1200);

  const codeMatch = opening.match(
    /(?:v[ée]rtice|marco|ponto)(?:\s+inicial)?(?:\s+(?:de\s+partida|denominado|sob\s+o\s+c[óo]digo))?\s+([A-Z0-9]{2,}(?:-[A-Z0-9]+)+)/i
  );
  const eMatch = opening.match(
    /(?:^|[\s,;(])(?:E|X)(?:\s*[:=]|\s+)\s*([\d.,]+)\s*m?(?=[\s,;).]|$)/i
  );
  const nMatch = opening.match(
    /(?:^|[\s,;(])(?:N|Y)(?:\s*[:=]|\s+)\s*([\d.,]+)\s*m?(?=[\s,;).]|$)/i
  );
  const zMatch = opening.match(
    /(?:altitude(?:\s+[Zh])?|cota|\bZ|\bh)(?:\s*[:=]|\s+)\s*(-?[\d.,]+)\s*m?(?=[\s,;).]|$)/i
  );

  const out: MemorialStartCoords = {};
  if (codeMatch) out.code = codeMatch[1].trim().toUpperCase();
  if (eMatch) {
    const val = parseLocaleNumber(eMatch[1]);
    if (Number.isFinite(val)) out.x = Number(val.toFixed(4));
  }
  if (nMatch) {
    const val = parseLocaleNumber(nMatch[1]);
    if (Number.isFinite(val)) out.y = Number(val.toFixed(4));
  }
  if (zMatch) {
    const val = parseLocaleNumber(zMatch[1]);
    if (Number.isFinite(val)) out.z = Number(val.toFixed(3));
  }
  return out;
}

export function extractMemorialLegs(rawText: string): ExtractedLeg[] {
  const normalized = rawText.replace(/\r?\n/g, " ").replace(/\s+/g, " ");
  const clauses = normalized.split(/;\s*/);
  const legs: ExtractedLeg[] = [];

  for (const clause of clauses) {
    const distMatch = clause.match(
      /dist[âa]ncia(?:\s+de)?\s*([\d.,]+)\s*m/i
    );
    const angMatch = clause.match(
      /(?:azimute|rumo)(?:\s+de)?\s*([0-9°'"dmas:.,\s]+?(?:NE|SE|SW|SO|NW|NO)?)(?=\s*(?:,|e\s+dist|até|ate|$))/i
    );
    if (!distMatch || !angMatch) continue;

    const distanceM = parseLocaleNumber(distMatch[1]);
    const angleRaw = angMatch[1].trim();
    const azimuthDeg = parseAngleOrBearingToAzimuth(angleRaw);

    if (azimuthDeg === null || !Number.isFinite(distanceM) || distanceM <= 0) {
      continue;
    }

    const confMatch = clause.match(
      /confrontando\s+com\s+([^,;]+?)(?=\s*(?:,|com\s+azimute|com\s+rumo|e\s+dist|$))/i
    );
    const toMatch = clause.match(
      /at[ée](?:\s+o)?(?:\s+(?:v[ée]rtice|marco|ponto))?\s+([A-Z0-9]{2,}(?:-[A-Z0-9]+)+)/i
    );

    legs.push({
      angleRaw,
      azimuthDeg,
      distanceM: Number(distanceM.toFixed(4)),
      confrontante: confMatch?.[1]?.trim() || "",
      toCode: toMatch?.[1]?.trim().toUpperCase() || undefined,
    });
  }

  return legs;
}

export function legsToReconstituicaoLines(legs: ExtractedLeg[]): string {
  return legs
    .map((l) =>
      l.toCode
        ? `${l.angleRaw};${l.distanceM.toFixed(4)};${l.confrontante};${l.toCode}`
        : `${l.angleRaw};${l.distanceM.toFixed(4)};${l.confrontante}`
    )
    .join("\n");
}

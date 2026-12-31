import { parseAngleOrBearingToAzimuth } from "@/lib/geo/bearing";

export interface ExtractedLeg {
  angleRaw: string;
  azimuthDeg: number;
  distanceM: number;
  confrontante: string;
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

    const distClean = distMatch[1].includes(",")
      ? distMatch[1].replace(/\./g, "").replace(",", ".")
      : distMatch[1];
    const distanceM = Number(distClean);
    const angleRaw = angMatch[1].trim();
    const azimuthDeg = parseAngleOrBearingToAzimuth(angleRaw);

    if (azimuthDeg === null || !Number.isFinite(distanceM) || distanceM <= 0) {
      continue;
    }

    const confMatch = clause.match(
      /confrontando\s+com\s+([^,;]+?)(?=\s*(?:,|com\s+azimute|com\s+rumo|e\s+dist|$))/i
    );

    legs.push({
      angleRaw,
      azimuthDeg,
      distanceM: Number(distanceM.toFixed(4)),
      confrontante: confMatch?.[1]?.trim() || "",
    });
  }

  return legs;
}

export function legsToReconstituicaoLines(legs: ExtractedLeg[]): string {
  return legs
    .map((l) => `${l.angleRaw};${l.distanceM.toFixed(4)};${l.confrontante}`)
    .join("\n");
}

import type { CoordPoint } from "@/store/types";
import type { CadastroData } from "@/store/slices/cadastro.slice";
import { normalizePolygon } from "@/lib/geo/normalize-polygon";
import { BRAZIL_UTM_ZONES, type BrazilUtmZone } from "@/lib/geo/utm-to-latlon";

export interface GeofluxFile {
  format: "geoflux";
  version: 1;
  projectName: string;
  crs: "SIRGAS 2000";
  utmZone: BrazilUtmZone;
  savedAt: string;
  cadastro?: Partial<CadastroData>;
  points: CoordPoint[];
}

export function serializeGeoflux(
  projectName: string,
  points: CoordPoint[],
  utmZone: BrazilUtmZone = "22S",
  cadastro?: CadastroData
): string {
  const ordered = normalizePolygon(points).map((pt) => ({
    ...pt,
    x: Number(pt.x.toFixed(4)),
    y: Number(pt.y.toFixed(4)),
    z: Number(pt.z.toFixed(3)),
  }));

  const payload: GeofluxFile = {
    format: "geoflux",
    version: 1,
    projectName: projectName.trim() || "Projeto MapeagroTools",
    crs: "SIRGAS 2000",
    utmZone,
    savedAt: new Date().toISOString(),
    cadastro,
    points: ordered,
  };

  return JSON.stringify(payload, null, 2);
}

export function parseGeoflux(raw: string): GeofluxFile {
  const parsed = JSON.parse(raw) as Partial<GeofluxFile>;
  if (parsed.format !== "geoflux" || !Array.isArray(parsed.points)) {
    throw new Error("Arquivo .geoflux inválido.");
  }

  const validZone = BRAZIL_UTM_ZONES.includes(parsed.utmZone as BrazilUtmZone)
    ? (parsed.utmZone as BrazilUtmZone)
    : "22S";

  const cleanPoints: CoordPoint[] = parsed.points
    .filter(
      (pt): pt is CoordPoint =>
        Boolean(pt?.id && pt?.code) &&
        [Number(pt.x), Number(pt.y), Number(pt.z)].every(Number.isFinite)
    )
    .map((pt) => ({
      id: String(pt.id),
      code: String(pt.code),
      x: Number(pt.x),
      y: Number(pt.y),
      z: Number(pt.z),
      method: pt.method ? String(pt.method) : undefined,
      confrontante: pt.confrontante ? String(pt.confrontante) : undefined,
    }));

  return {
    format: "geoflux",
    version: 1,
    projectName: parsed.projectName ? String(parsed.projectName) : "Projeto .geoflux",
    crs: "SIRGAS 2000",
    utmZone: validZone,
    savedAt: parsed.savedAt ? String(parsed.savedAt) : new Date().toISOString(),
    cadastro: parsed.cadastro && typeof parsed.cadastro === "object" ? parsed.cadastro : undefined,
    points: normalizePolygon(cleanPoints),
  };
}

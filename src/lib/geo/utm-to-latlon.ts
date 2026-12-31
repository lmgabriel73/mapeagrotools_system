const A = 6378137.0;
const F = 1 / 298.257222101;
const E2 = F * (2 - F);
const EP2 = E2 / (1 - E2);
const K0 = 0.9996;

export type BrazilUtmZone =

  | "18N" | "19N" | "20N" | "21N" | "22N"
  | "18S" | "19S" | "20S" | "21S" | "22S" | "23S" | "24S" | "25S";

export const BRAZIL_UTM_ZONES: BrazilUtmZone[] = [
  "18N", "19N", "20N", "21N", "22N",
  "18S", "19S", "20S", "21S", "22S", "23S", "24S", "25S",
];

export function utmToLatLonSirgas(
  easting: number,
  northing: number,
  zone: BrazilUtmZone = "22S"
): { lat: number; lon: number } {
  const zoneNumber = Number(zone.slice(0, 2));
  const isSouth = zone.endsWith("S");
  const x = easting - 500000.0;
  const y = isSouth ? northing - 10000000.0 : northing;
  const m = y / K0;
  const mu = m / (A * (1 - E2 / 4 - (3 * E2 ** 2) / 64 - (5 * E2 ** 3) / 256));
  const e1 = (1 - Math.sqrt(1 - E2)) / (1 + Math.sqrt(1 - E2));

  const phi1 =
    mu +
    ((3 * e1) / 2 - (27 * e1 ** 3) / 32) * Math.sin(2 * mu) +
    ((21 * e1 ** 2) / 16 - (55 * e1 ** 4) / 32) * Math.sin(4 * mu) +
    ((151 * e1 ** 3) / 96) * Math.sin(6 * mu) +
    ((1097 * e1 ** 4) / 512) * Math.sin(8 * mu);

  const sinP = Math.sin(phi1);
  const cosP = Math.cos(phi1);
  const tanP = Math.tan(phi1);
  const n1 = A / Math.sqrt(1 - E2 * sinP ** 2);
  const t1 = tanP ** 2;
  const c1 = EP2 * cosP ** 2;
  const r1 = (A * (1 - E2)) / (1 - E2 * sinP ** 2) ** 1.5;
  const d = x / (n1 * K0);

  const latRad =
    phi1 -
    ((n1 * tanP) / r1) *
      (d ** 2 / 2 -
        ((5 + 3 * t1 + 10 * c1 - 4 * c1 ** 2 - 9 * EP2) * d ** 4) / 24 +
        ((61 + 90 * t1 + 298 * c1 + 45 * t1 ** 2 - 252 * EP2 - 3 * c1 ** 2) * d ** 6) / 720);

  const lonRad =
    (d -
      ((1 + 2 * t1 + c1) * d ** 3) / 6 +
      ((5 - 2 * c1 + 28 * t1 - 3 * c1 ** 2 + 8 * EP2 + 24 * t1 ** 2) * d ** 5) / 120) /
    cosP;

  const lon0 = zoneNumber * 6 - 183;
  return {
    lat: (latRad * 180) / Math.PI,
    lon: lon0 + (lonRad * 180) / Math.PI,
  };
}

import type { BrazilUtmZone } from "@/lib/geo/utm-to-latlon";

const A = 6378137.0;
const F = 1 / 298.257222101;
const E2 = F * (2 - F);
const EP2 = E2 / (1 - E2);
const K0 = 0.9996;

export function latLonToUtmSirgas(
  latDeg: number,
  lonDeg: number,
  zone: BrazilUtmZone = "22S"
): { easting: number; northing: number } {
  const zoneNumber = Number(zone.slice(0, 2));
  const isSouth = zone.endsWith("S");
  const lat = (latDeg * Math.PI) / 180;
  const lon = (lonDeg * Math.PI) / 180;
  const lon0 = ((zoneNumber * 6 - 183) * Math.PI) / 180;

  const sinL = Math.sin(lat);
  const cosL = Math.cos(lat);
  const tanL = Math.tan(lat);

  const n = A / Math.sqrt(1 - E2 * sinL ** 2);
  const t = tanL ** 2;
  const c = EP2 * cosL ** 2;
  const aTerm = cosL * (lon - lon0);

  const m =
    A *
    ((1 - E2 / 4 - (3 * E2 ** 2) / 64 - (5 * E2 ** 3) / 256) * lat -
      ((3 * E2) / 8 + (3 * E2 ** 2) / 32 + (45 * E2 ** 3) / 1024) * Math.sin(2 * lat) +
      ((15 * E2 ** 2) / 256 + (45 * E2 ** 3) / 1024) * Math.sin(4 * lat) -
      ((35 * E2 ** 3) / 3072) * Math.sin(6 * lat));

  const easting =
    500000.0 +
    K0 *
      n *
      (aTerm +
        ((1 - t + c) * aTerm ** 3) / 6 +
        ((5 - 18 * t + t ** 2 + 72 * c - 58 * EP2) * aTerm ** 5) / 120);

  const rawNorthing =
    K0 *
    (m +
      n *
        tanL *
        (aTerm ** 2 / 2 +
          ((5 - t + 9 * c + 4 * c ** 2) * aTerm ** 4) / 24 +
          ((61 - 58 * t + t ** 2 + 600 * c - 330 * EP2) * aTerm ** 6) / 720));

  return {
    easting,
    northing: isSouth ? rawNorthing + 10000000.0 : rawNorthing,
  };
}

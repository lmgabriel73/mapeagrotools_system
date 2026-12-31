import type { CoordPoint } from "@/store/types";
import { normalizePolygon } from "@/lib/geo/normalize-polygon";
import { formatXY, formatZ } from "@/lib/geo/format";
import type { BrazilUtmZone } from "@/lib/geo/utm-to-latlon";

function buildSirgasPrj(zone: BrazilUtmZone): string {
  const num = Number(zone.slice(0, 2));
  const isSouth = zone.endsWith("S");
  const cm = num * 6 - 183;
  const fn = isSouth ? 10000000 : 0;
  return (
    `PROJCS["SIRGAS_2000_UTM_Zone_${zone}",` +
    `GEOGCS["GCS_SIRGAS_2000",DATUM["D_SIRGAS_2000",` +
    `SPHEROID["GRS_1980",6378137.0,298.257222101]],` +
    `PRIMEM["Greenwich",0.0],UNIT["Degree",0.0174532925199433]],` +
    `PROJECTION["Transverse_Mercator"],` +
    `PARAMETER["False_Easting",500000.0],PARAMETER["False_Northing",${fn}.0],` +
    `PARAMETER["Central_Meridian",${cm}.0],PARAMETER["Scale_Factor",0.9996],` +
    `PARAMETER["Latitude_Of_Origin",0.0],UNIT["Meter",1.0]]`
  );
}

function writeShpHeader(view: DataView, fileCode: number, words: number, shapeType: number, b: number[]) {
  view.setInt32(0, fileCode, false);
  view.setInt32(24, words, false);
  view.setInt32(28, 1000, true);
  view.setInt32(32, shapeType, true);
  view.setFloat64(36, b[0], true);
  view.setFloat64(44, b[1], true);
  view.setFloat64(52, b[2], true);
  view.setFloat64(60, b[3], true);
}

function buildDbf(label: string, areaM2: number, perimM: number, zone: string): Uint8Array {
  const enc = new TextEncoder();
  const fields: Array<[string, string, number, number]> = [
    ["NOME", "C", 24, 0],
    ["FUSO", "C", 6, 0],
    ["AREA_M2", "N", 16, 4],
    ["PERIM_M", "N", 16, 4],
  ];
  const headerLen = 32 + fields.length * 32 + 1;
  const recLen = 1 + fields.reduce((s, f) => s + f[2], 0);
  const out = new Uint8Array(headerLen + recLen + 1);
  const v = new DataView(out.buffer);
  out[0] = 0x03;
  out[1] = 126;
  out[2] = 12;
  out[3] = 31;
  v.setUint32(4, 1, true);
  v.setUint16(8, headerLen, true);
  v.setUint16(10, recLen, true);
  fields.forEach(([name, type, len, dec], idx) => {
    const off = 32 + idx * 32;
    out.set(enc.encode(name).subarray(0, 10), off);
    out[off + 11] = type.charCodeAt(0);
    out[off + 16] = len;
    out[off + 17] = dec;
  });
  out[headerLen - 1] = 0x0d;
  out[headerLen] = 0x20;
  const rowStr =
    label.slice(0, 24).padEnd(24, " ") +
    zone.slice(0, 6).padEnd(6, " ") +
    formatXY(areaM2).padStart(16, " ") +
    formatXY(perimM).padStart(16, " ");
  out.set(enc.encode(rowStr).subarray(0, recLen - 1), headerLen + 1);
  out[headerLen + recLen] = 0x1a;
  return out;
}

function crc32(data: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < data.length; i++) {
    c ^= data[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function packStoreZip(entries: Array<{ name: string; data: Uint8Array }>): Blob {
  const enc = new TextEncoder();
  const locals: Uint8Array[] = [];
  const centrals: Uint8Array[] = [];
  let offset = 0;

  for (const e of entries) {
    const nameB = enc.encode(e.name);
    const crc = crc32(e.data);
    const lh = new Uint8Array(30 + nameB.length);
    const lv = new DataView(lh.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, e.data.length, true);
    lv.setUint32(22, e.data.length, true);
    lv.setUint16(26, nameB.length, true);
    lh.set(nameB, 30);
    locals.push(lh, e.data);

    const ch = new Uint8Array(46 + nameB.length);
    const cv = new DataView(ch.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, e.data.length, true);
    cv.setUint32(24, e.data.length, true);
    cv.setUint16(28, nameB.length, true);
    cv.setUint32(42, offset, true);
    ch.set(nameB, 46);
    centrals.push(ch);
    offset += lh.length + e.data.length;
  }

  const cdSize = centrals.reduce((s, b) => s + b.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, offset, true);

  return new Blob([...locals, ...centrals, eocd] as BlobPart[], { type: "application/zip" });
}

export function buildPolygonShapefileZip(points: CoordPoint[], zone: BrazilUtmZone): Blob | null {
  const ordered = normalizePolygon(points);
  if (ordered.length < 3) return null;
  const ring = [...ordered, ordered[0]];
  const xs = ordered.map((p) => p.x);
  const ys = ordered.map((p) => p.y);
  const bbox = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  const contentBytes = 4 + 32 + 4 + 4 + 4 + ring.length * 16;
  const shp = new Uint8Array(100 + 8 + contentBytes);
  const sv = new DataView(shp.buffer);
  writeShpHeader(sv, 9994, shp.length / 2, 5, bbox);
  sv.setInt32(100, 1, false);
  sv.setInt32(104, contentBytes / 2, false);
  sv.setInt32(108, 5, true);
  bbox.forEach((b, i) => sv.setFloat64(112 + i * 8, b, true));
  sv.setInt32(144, 1, true);
  sv.setInt32(148, ring.length, true);
  sv.setInt32(152, 0, true);
  ring.forEach((pt, i) => {
    sv.setFloat64(156 + i * 16, Number(formatXY(pt.x)), true);
    sv.setFloat64(164 + i * 16, Number(formatXY(pt.y)), true);
  });

  const shx = new Uint8Array(108);
  const xv = new DataView(shx.buffer);
  writeShpHeader(xv, 9994, 54, 5, bbox);
  xv.setInt32(100, 50, false);
  xv.setInt32(104, contentBytes / 2, false);

  let area2 = 0;
  let perim = 0;
  for (let i = 0; i < ordered.length; i++) {
    const a = ordered[i];
    const b = ordered[(i + 1) % ordered.length];
    area2 += a.x * b.y - b.x * a.y;
    perim += Math.hypot(b.x - a.x, b.y - a.y);
  }

  return packStoreZip([
    { name: "perimetro_mapeagrotools.shp", data: shp },
    { name: "perimetro_mapeagrotools.shx", data: shx },
    { name: "perimetro_mapeagrotools.dbf", data: buildDbf("Perimetro", Math.abs(area2) / 2, perim, zone) },
    { name: "perimetro_mapeagrotools.prj", data: new TextEncoder().encode(buildSirgasPrj(zone)) },
  ]);
}

export function parseShpVertices(buffer: ArrayBuffer): CoordPoint[] {
  const v = new DataView(buffer);
  if (buffer.byteLength < 112 || v.getInt32(0, false) !== 9994) return [];
  const shapeType = v.getInt32(108, true);
  const raw: Array<{ x: number; y: number; z: number }> = [];

  if (shapeType === 5 || shapeType === 15 || shapeType === 3 || shapeType === 13) {
    const numParts = v.getInt32(144, true);
    const numPoints = v.getInt32(148, true);
    const ptsStart = 152 + numParts * 4;
    for (let i = 0; i < numPoints; i++) {
      const off = ptsStart + i * 16;
      if (off + 16 > buffer.byteLength) break;
      raw.push({ x: v.getFloat64(off, true), y: v.getFloat64(off + 8, true), z: 0 });
    }
  }

  if (raw.length > 2) {
    const f = raw[0];
    const l = raw[raw.length - 1];
    if (Math.hypot(f.x - l.x, f.y - l.y) < 1e-4) raw.pop();
  }

  return normalizePolygon(
    raw.map((p, idx) => ({
      id: `shp-${idx + 1}`,
      code: `SHP-P-${String(idx + 1).padStart(4, "0")}`,
      x: Number(formatXY(p.x)),
      y: Number(formatXY(p.y)),
      z: Number(formatZ(p.z)),
      method: "PG9",
    }))
  );
}
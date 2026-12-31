function parseDmsOrDecimal(raw: string): number {
  const cleaned = raw.trim().replace(",", ".");
  const dms = cleaned.match(
    /^(\d+(?:\.\d+)?)\s*[°d:\s]\s*(\d+(?:\.\d+)?)?\s*['m:\s]?\s*(\d+(?:\.\d+)?)?\s*["s]?$/i
  );
  if (dms) {
    const d = Number(dms[1]) || 0;
    const m = Number(dms[2]) || 0;
    const s = Number(dms[3]) || 0;
    return d + m / 60 + s / 3600;
  }
  return Number(cleaned);
}

export function parseAngleOrBearingToAzimuth(raw: string): number | null {
  const text = raw.trim().toUpperCase();
  if (!text) return null;

  const quadMatch = text.match(/^(.*?)\s*(NE|SE|SW|SO|NW|NO)$/);
  if (quadMatch) {
    const val = parseDmsOrDecimal(quadMatch[1]);
    if (!Number.isFinite(val) || val < 0 || val > 90) return null;
    const q = quadMatch[2];
    if (q === "NE") return val;
    if (q === "SE") return 180 - val;
    if (q === "SW" || q === "SO") return 180 + val;
    return (360 - val) % 360;
  }

  const az = parseDmsOrDecimal(text);
  if (!Number.isFinite(az)) return null;
  return ((az % 360) + 360) % 360;
}

import { createClient } from "@supabase/supabase-js";
import type { CoordPoint } from "@/store/types";
import { normalizePolygon } from "@/lib/geo/normalize-polygon";
import { BRAZIL_UTM_ZONES, type BrazilUtmZone } from "@/lib/geo/utm-to-latlon";

export function getSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error("Defina NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY no .env.local");
  }
  return createClient(url, key);
}

export async function createOrSaveProject(
  name: string,
  points: CoordPoint[],
  utmZone: BrazilUtmZone,
  existingId?: string | null
): Promise<string> {
  const supabase = getSupabaseClient();
  let projectId = existingId ?? null;

  if (!projectId) {
    const { data, error } = await supabase
      .from("projects")
      .insert({ name, crs: "SIRGAS 2000", utm_zone: utmZone })
      .select("id")
      .single();
    if (error) throw error;
    projectId = data.id as string;
  } else {
    const { error } = await supabase
      .from("projects")
      .update({ name, utm_zone: utmZone, updated_at: new Date().toISOString() })
      .eq("id", projectId);
    if (error) throw error;
  }

  const ordered = normalizePolygon(points);
  const keepIds = new Set(ordered.map((pt) => pt.id));

  const { data: existingVerts, error: selErr } = await supabase
    .from("vertices")
    .select("id")
    .eq("project_id", projectId);
  if (selErr) throw selErr;

  const removedIds = (existingVerts ?? [])
    .map((v) => String(v.id))
    .filter((id) => !keepIds.has(id));

  if (removedIds.length > 0) {
    const { error: delErr } = await supabase
      .from("vertices")
      .delete()
      .eq("project_id", projectId)
      .in("id", removedIds);
    if (delErr) throw delErr;
  }

  if (ordered.length > 0) {
    const rows = ordered.map((pt) => ({
      project_id: projectId,
      id: pt.id,
      code: pt.code,
      x: Number(pt.x.toFixed(4)),
      y: Number(pt.y.toFixed(4)),
      z: Number(pt.z.toFixed(3)),
      method: pt.method ?? null,
      confrontante: pt.confrontante ?? null,
    }));

    const { error: upsertErr } = await supabase
      .from("vertices")
      .upsert(rows, { onConflict: "project_id,id" });
    if (upsertErr) throw upsertErr;
  }

  return projectId;
}

export async function loadLatestProject(): Promise<{
  id: string;
  name: string;
  utmZone: BrazilUtmZone;
  points: Record<string, CoordPoint>;
} | null> {
  const supabase = getSupabaseClient();
  const { data: proj, error: pErr } = await supabase
    .from("projects")
    .select("id, name, utm_zone")
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (pErr) throw pErr;
  if (!proj) return null;

  const { data: verts, error: vErr } = await supabase
    .from("vertices")
    .select("id, code, x, y, z, method, confrontante")
    .eq("project_id", proj.id);
  if (vErr) throw vErr;

  const validZone = BRAZIL_UTM_ZONES.includes(proj.utm_zone as BrazilUtmZone)
    ? (proj.utm_zone as BrazilUtmZone)
    : "22S";

  const map: Record<string, CoordPoint> = {};
  for (const v of verts ?? []) {
    map[v.id] = {
      id: v.id,
      code: v.code,
      x: Number(v.x),
      y: Number(v.y),
      z: Number(v.z),
      method: v.method ?? undefined,
      confrontante: v.confrontante ?? undefined,
    };
  }
  return { id: proj.id as string, name: proj.name as string, utmZone: validZone, points: map };
}

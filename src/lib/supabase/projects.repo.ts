import { createClient } from "@supabase/supabase-js";
import type { CoordPoint } from "@/store/types";
import { normalizePolygon } from "@/lib/geo/normalize-polygon";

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
  existingId?: string | null
): Promise<string> {
  const supabase = getSupabaseClient();
  let projectId = existingId ?? null;

  if (!projectId) {
    const { data, error } = await supabase
      .from("projects")
      .insert({ name, crs: "SIRGAS 2000", utm_zone: "22S" })
      .select("id")
      .single();
    if (error) throw error;
    projectId = data.id as string;
  }

  const ordered = normalizePolygon(points);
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

  return projectId;
}

export async function loadLatestProject(): Promise<{
  id: string;
  name: string;
  points: Record<string, CoordPoint>;
} | null> {
  const supabase = getSupabaseClient();
  const { data: proj, error: pErr } = await supabase
    .from("projects")
    .select("id, name")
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
  return { id: proj.id as string, name: proj.name as string, points: map };
}

import { createClient } from "@supabase/supabase-js";
import type { CoordPoint } from "@/store/types";
import type { CadastroData } from "@/store/slices/cadastro.slice";
import { normalizePolygon } from "@/lib/geo/normalize-polygon";
import { BRAZIL_UTM_ZONES, type BrazilUtmZone } from "@/lib/geo/utm-to-latlon";

export interface SavedProjectMeta {
  id: string;
  name: string;
  utmZone: BrazilUtmZone;
}

export function getSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error("Defina NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY no .env.local");
  }
  return createClient(url, key);
}

function toValidZone(raw: unknown): BrazilUtmZone {
  return BRAZIL_UTM_ZONES.includes(raw as BrazilUtmZone) ? (raw as BrazilUtmZone) : "22S";
}

export async function createOrSaveProject(
  name: string,
  points: CoordPoint[],
  utmZone: BrazilUtmZone,
  existingId?: string | null,
  cadastro?: CadastroData
): Promise<string> {
  const supabase = getSupabaseClient();
  let projectId = existingId ?? null;

  if (!projectId) {
    const { data, error } = await supabase
      .from("projects")
      .insert({ name, crs: "SIRGAS 2000", utm_zone: utmZone, cadastro: cadastro ?? null })
      .select("id")
      .single();
    if (error) throw error;
    projectId = data.id as string;
  } else {
    const { error } = await supabase
      .from("projects")
      .update({
        name,
        utm_zone: utmZone,
        cadastro: cadastro ?? null,
        updated_at: new Date().toISOString(),
      })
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

export async function listSavedProjects(): Promise<SavedProjectMeta[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("projects")
    .select("id, name, utm_zone")
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((p) => ({
    id: String(p.id),
    name: String(p.name),
    utmZone: toValidZone(p.utm_zone),
  }));
}

export async function loadProjectById(projectId: string): Promise<{
  id: string;
  name: string;
  utmZone: BrazilUtmZone;
  cadastro?: Partial<CadastroData>;
  points: Record<string, CoordPoint>;
} | null> {
  const supabase = getSupabaseClient();
  const { data: proj, error: pErr } = await supabase
    .from("projects")
    .select("id, name, utm_zone, cadastro")
    .eq("id", projectId)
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
  return {
    id: String(proj.id),
    name: String(proj.name),
    utmZone: toValidZone(proj.utm_zone),
    cadastro:
      proj.cadastro && typeof proj.cadastro === "object"
        ? (proj.cadastro as Partial<CadastroData>)
        : undefined,
    points: map,
  };
}

export async function deleteProjectById(projectId: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from("projects").delete().eq("id", projectId);
  if (error) throw error;
}

export async function loadLatestProject() {
  const list = await listSavedProjects();
  return list[0] ? loadProjectById(list[0].id) : null;
}

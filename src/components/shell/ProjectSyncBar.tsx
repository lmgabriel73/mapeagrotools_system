"use client";

import { useRef, useState } from "react";
import { useProjectStore } from "@/store";
import type { CoordPoint } from "@/store/types";
import { BRAZIL_UTM_ZONES, type BrazilUtmZone } from "@/lib/geo/utm-to-latlon";
import { parseGeoflux, serializeGeoflux } from "@/lib/io/geoflux";
import { downloadTextFile } from "@/lib/io/write-txt-csv";
import {
  createOrSaveProject,
  deleteProjectById,
  listSavedProjects,
  loadProjectById,
  type SavedProjectMeta,
} from "@/lib/supabase/projects.repo";

function formatErr(err: unknown, fallback: string): string {
  if (err && typeof err === "object" && "message" in err && typeof err.message === "string") {
    return err.message;
  }
  return fallback;
}

export function ProjectSyncBar() {
  const points = useProjectStore((s) => s.points);
  const utmZone = useProjectStore((s) => s.utmZone);
  const setUtmZone = useProjectStore((s) => s.setUtmZone);
  const cadastro = useProjectStore((s) => s.cadastro);
  const updateCadastro = useProjectStore((s) => s.updateCadastro);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [projectId, setProjectId] = useState<string | null>(null);
  const [savedList, setSavedList] = useState<SavedProjectMeta[]>([]);
  const [name, setName] = useState("Fazenda Modelo");
  const [status, setStatus] = useState("Pronto (local)");

  const refreshList = async () => {
    const items = await listSavedProjects();
    setSavedList(items);
    return items;
  };

  const handleNewProject = () => {
    setProjectId(null);
    setName("Novo Imóvel");
    setStatus("Novo projeto pronto (salvar criará novo ID no Supabase)");
  };

  const handleSave = async () => {
    try {
      setStatus("Salvando...");
      const id = await createOrSaveProject(name, Object.values(points), utmZone, projectId, cadastro);
      setProjectId(id);
      await refreshList();
      setStatus(`Salvo (${id.slice(0, 8)} · ${utmZone})`);
    } catch (err) {
      setStatus(formatErr(err, "Erro ao salvar"));
    }
  };

  const handleOpenSelected = async (targetId: string) => {
    if (!targetId) return;
    try {
      setStatus("Carregando...");
      const loaded = await loadProjectById(targetId);
      if (!loaded) {
        setStatus("Projeto não encontrado");
        return;
      }
      useProjectStore.setState({ points: loaded.points, utmZone: loaded.utmZone });
      if (loaded.cadastro) updateCadastro(loaded.cadastro);
      setProjectId(loaded.id);
      setName(loaded.name);
      setStatus(`Carregado: ${loaded.name} (${loaded.utmZone})`);
    } catch (err) {
      setStatus(formatErr(err, "Erro ao carregar"));
    }
  };

  const handleDeleteCurrent = async () => {
    if (!projectId) return;
    if (!window.confirm(`Excluir "${name}" (${projectId.slice(0, 8)}) do Supabase?`)) return;
    try {
      setStatus("Excluindo...");
      await deleteProjectById(projectId);
      setProjectId(null);
      await refreshList();
      setStatus("Projeto excluído do Supabase");
    } catch (err) {
      setStatus(formatErr(err, "Erro ao excluir"));
    }
  };

  const handleRefresh = async () => {
    try {
      const items = await refreshList();
      setStatus(`${items.length} projeto(s) no Supabase`);
    } catch (err) {
      setStatus(formatErr(err, "Erro ao listar"));
    }
  };

  const handleExportGeoflux = () => {
    const safeSlug = name.trim().toLowerCase().replace(/[^a-z0-9]+/gi, "-") || "projeto";
    const content = serializeGeoflux(name, Object.values(points), utmZone, cadastro);
    downloadTextFile(`${safeSlug}.geoflux`, content, "application/json;charset=utf-8");
    setStatus(`Exportado: ${safeSlug}.geoflux (${utmZone})`);
  };

  const handleOpenGeoflux = async (file?: File) => {
    if (!file) return;
    try {
      const data = parseGeoflux(await file.text());
      const map: Record<string, CoordPoint> = {};
      for (const pt of data.points) map[pt.id] = pt;
      useProjectStore.setState({ points: map, utmZone: data.utmZone });
      if (data.cadastro) updateCadastro(data.cadastro);
      setName(data.projectName);
      setProjectId(null);
      setStatus(`Aberto: ${data.projectName} (${data.points.length} vértices, ${data.utmZone})`);
    } catch (err) {
      setStatus(formatErr(err, "Erro ao abrir .geoflux"));
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="mb-3 flex flex-wrap items-center gap-2 rounded border border-[#d7dde3] bg-[#f8fafc] px-2.5 py-1.5 text-[11px]">
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="w-40 rounded border border-[#cbd5e1] bg-white px-2 py-0.5"
        placeholder="Nome do projeto"
      />
      <select
        value={utmZone}
        onChange={(e) => setUtmZone(e.target.value as BrazilUtmZone)}
        className="rounded border border-[#cbd5e1] bg-white px-1.5 py-0.5 font-mono"
      >
        {BRAZIL_UTM_ZONES.map((z) => (
          <option key={z} value={z}>
            {z}
          </option>
        ))}
      </select>
      <button
        type="button"
        onClick={handleNewProject}
        className="cursor-pointer rounded border border-[#cbd5e1] bg-white px-2 py-0.5 font-medium text-[#1e293b] hover:bg-[#eef2f5]"
      >
        Novo projeto
      </button>
      <button
        type="button"
        onClick={handleSave}
        className="cursor-pointer rounded bg-[#1e9e54] px-2.5 py-0.5 font-semibold text-white hover:bg-[#178244]"
      >
        Salvar no Supabase
      </button>
      <button
        type="button"
        onClick={handleRefresh}
        className="cursor-pointer rounded border border-[#cbd5e1] bg-white px-2 py-0.5 font-medium text-[#1e293b] hover:bg-[#eef2f5]"
      >
        Listar salvos
      </button>
      {savedList.length > 0 && (
        <select
          value={projectId ?? ""}
          onChange={(e) => handleOpenSelected(e.target.value)}
          className="max-w-48 rounded border border-[#cbd5e1] bg-white px-1.5 py-0.5"
        >
          <option value="">Abrir projeto...</option>
          {savedList.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} ({p.utmZone})
            </option>
          ))}
        </select>
      )}
      {projectId && (
        <button
          type="button"
          onClick={handleDeleteCurrent}
          className="cursor-pointer rounded border border-[#fecaca] bg-[#fef2f2] px-2 py-0.5 font-medium text-[#b91c1c] hover:bg-[#fee2e2]"
        >
          Excluir salvo
        </button>
      )}
      <button
        type="button"
        onClick={handleExportGeoflux}
        className="cursor-pointer rounded border border-[#264653] bg-white px-2.5 py-0.5 font-medium text-[#264653] hover:bg-[#e6eff2]"
      >
        Salvar .geoflux
      </button>
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        className="cursor-pointer rounded border border-[#cbd5e1] bg-white px-2.5 py-0.5 font-medium text-[#1e293b] hover:bg-[#eef2f5]"
      >
        Abrir .geoflux
      </button>
      <input
        ref={fileRef}
        type="file"
        accept=".geoflux,.json"
        onChange={(e) => handleOpenGeoflux(e.target.files?.[0])}
        className="hidden"
      />
      <span className="font-mono text-[10px] text-[#475569]">{status}</span>
    </div>
  );
}


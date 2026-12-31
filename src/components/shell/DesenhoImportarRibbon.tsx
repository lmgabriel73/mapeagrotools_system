"use client";

import { useRef, useState } from "react";
import { useProjectStore } from "@/store";
import { RibbonIcon } from "@/components/shell/ribbon-icons";
import { dispatchCadAction, type CadActionType } from "@/features/desenho/cad-events";
import { parseVerticesText } from "@/lib/io/read-txt-csv";
import { parseGeoJsonVertices, parseKmlVertices } from "@/lib/io/read-kml-geojson";
import { parseDxfVertices } from "@/lib/io/read-dxf";
import { parseGpxVertices } from "@/lib/io/read-gpx";
import { parseRw5Vertices } from "@/lib/io/read-rw5";
import { parseOdsXmlVertices } from "@/lib/io/read-ods-xml";
import { parseShpVertices } from "@/lib/io/shapefile";
import { extractTextFromDocx } from "@/lib/io/read-docx";
import {
  extractMemorialLegs,
  extractMemorialStartCoords,
  legsToReconstituicaoLines,
} from "@/lib/io/read-memorial";
import { computeTraverseClosure } from "@/features/reconstituicao/traverse.logic";

const IMPORT_ITEMS = [
  { label: "TXT", accept: ".txt" },
  { label: "CSV / SIGEF", accept: ".csv" },
  { label: "CSV / EXCEL", accept: ".csv" },
  { label: "Ins. Coord.", accept: "" },
  { label: "Memorial / Prévia", accept: ".pdf,.txt" },
  { label: "Memorial inteligente", accept: ".docx,.txt,.md" },
  { label: "DXF", accept: ".dxf" },
  { label: "KML", accept: ".kml" },
  { label: "GPX", accept: ".gpx" },
  { label: "Shapefile", accept: ".shp" },
  { label: "ODS", accept: ".xml,.ods" },
  { label: "RW5", accept: ".rw5" },
  { label: "PPP IBGE", accept: ".txt,.csv,.xml" },
  { label: "Pós-processado", accept: ".xml,.xls,.csv,.txt" },
  { label: "Imagem", accept: "image/*" },
  { label: "Projeto .geoflux", accept: ".geoflux,.json" },
];

export function DesenhoImportarRibbon({ mode }: { mode: "desenho" | "importar" }) {
  const activeTool = useProjectStore((s) => s.activeTool);
  const setActiveTool = useProjectStore((s) => s.setActiveTool);
  const setActiveModule = useProjectStore((s) => s.setActiveModule);
  const utmZone = useProjectStore((s) => s.utmZone);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [acceptFilter, setAcceptFilter] = useState(".txt,.csv");
  const [activeLabel, setActiveLabel] = useState("");
  const [osnapOn, setOsnapOn] = useState(true);
  const [status, setStatus] = useState("");

  const handlePickedFile = async (file?: File) => {
    if (!file) return;
    const lower = file.name.toLowerCase();
    try {
      if (lower.endsWith(".shp")) {
        const pts = parseShpVertices(await file.arrayBuffer());
        useProjectStore.setState({ points: Object.fromEntries(pts.map((p) => [p.id, p])) });
        setStatus(`${pts.length} vértices importados de ${file.name}.`);
        return;
      }
      if (activeLabel === "Memorial inteligente" || lower.endsWith(".docx")) {
        const raw = lower.endsWith(".docx") ? await extractTextFromDocx(file) : await file.text();
        const start = extractMemorialStartCoords(raw);
        const legs = extractMemorialLegs(raw);
        const res = computeTraverseClosure(
          String(start.x ?? 778240),
          String(start.y ?? 7348285.62),
          String(start.z ?? 842.15),
          legsToReconstituicaoLines(legs),
          start.code ?? "AKOP-M-0001",
          true
        );
        useProjectStore.setState({ points: Object.fromEntries(res.pts.map((p) => [p.id, p])) });
        setStatus(`Memorial ${file.name}: ${res.pts.length} vértices gerados.`);
        return;
      }
      const text = await file.text();
      if (lower.endsWith(".geoflux") || lower.endsWith(".json")) {
        const data = JSON.parse(text);
        if (data.points) useProjectStore.setState({ points: data.points });
        setStatus(`Projeto ${file.name} aberto.`);
        return;
      }
      const pts = lower.endsWith(".dxf")
        ? parseDxfVertices(text)
        : lower.endsWith(".kml")
          ? parseKmlVertices(text, utmZone)
          : lower.endsWith(".gpx")
            ? parseGpxVertices(text, utmZone)
            : lower.endsWith(".rw5")
              ? parseRw5Vertices(text)
              : lower.endsWith(".xml")
                ? parseOdsXmlVertices(text)
                : lower.endsWith(".geojson")
                  ? parseGeoJsonVertices(text, utmZone)
                  : parseVerticesText(text);
      if (pts.length > 0) {
        useProjectStore.setState({ points: Object.fromEntries(pts.map((p) => [p.id, p])) });
      }
      setStatus(`${pts.length} vértice(s) carregado(s) de ${file.name}.`);
    } catch {
      setStatus(`Não foi possível ler ${file.name}.`);
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  };
  const triggerImport = (label: string, accept: string) => {
    setActiveLabel(label);
    setActiveTool(label);
    if (!accept) {
      setActiveModule("configuracoes");
      return;
    }
    setAcceptFilter(accept);
    setTimeout(() => fileRef.current?.click(), 0);
  };

  return (
    <div className="mb-2 overflow-hidden rounded border border-[#c7d0d9] bg-[#f5f7f9] text-[10.5px] text-[#1e293b]">
      <input ref={fileRef} type="file" accept={acceptFilter} onChange={(e) => handlePickedFile(e.target.files?.[0])} className="hidden" />
      {mode === "desenho" ? (
        <div className="flex flex-wrap items-stretch gap-1 border-b border-[#cbd5e1] px-2 py-1.5">
          <button type="button" onClick={() => { useProjectStore.setState({ points: {} }); setActiveTool("Novo"); }} className="flex h-[58px] w-12 cursor-pointer flex-col items-center justify-center rounded border border-transparent text-[#334155] hover:border-[#cbd5e1] hover:bg-white">
            <RibbonIcon name="Novo" className="h-5 w-5" />
            <span className="mt-1">Novo</span>
          </button>
          <div className="flex flex-col justify-between border-r border-[#d5dde5] pr-2">
            {["Salvar", "Salvar como", "Abrir"].map((lbl) => (
              <button key={lbl} type="button" onClick={() => (lbl === "Abrir" ? triggerImport(lbl, ".geoflux,.json") : setActiveTool(lbl); const m: Record<string, CadActionType> = { Salvar: "salvar", "Salvar como": "salvar-como", "Copiar Original": "copiar-original", "Colar Original": "colar-original" }; if (m[lbl]) dispatchCadAction(m[lbl]);)} className="flex cursor-pointer items-center gap-1.5 rounded px-1.5 py-0.5 text-left text-[#334155] hover:bg-white">
                <RibbonIcon name={lbl} className="h-3.5 w-3.5" />
                <span>{lbl}</span>
              </button>
            ))}
          </div>
          <div className="flex flex-col justify-center gap-1 border-r border-[#d5dde5] px-2">
            {["Copiar Original", "Colar Original"].map((lbl) => (
              <button key={lbl} type="button" onClick={() => setActiveTool(lbl); const m: Record<string, CadActionType> = { Salvar: "salvar", "Salvar como": "salvar-como", "Copiar Original": "copiar-original", "Colar Original": "colar-original" }; if (m[lbl]) dispatchCadAction(m[lbl]);} className="flex cursor-pointer items-center gap-1.5 rounded px-1.5 py-0.5 text-left text-[#334155] hover:bg-white">
                <RibbonIcon name={lbl} className="h-3.5 w-3.5" />
                <span>{lbl}</span>
              </button>
            ))}
          </div>
          <div className="flex flex-col justify-center gap-1 border-r border-[#d5dde5] px-2">
            <button type="button" onClick={() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "z", ctrlKey: true }))} className="flex cursor-pointer items-center gap-1.5 rounded px-1.5 py-0.5 text-left text-[#334155] hover:bg-white">
              <RibbonIcon name="Desfazer" className="h-3.5 w-3.5" />
              <span>Desfazer</span>
            </button>
            <button type="button" onClick={() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "y", ctrlKey: true }))} className="flex cursor-pointer items-center gap-1.5 rounded px-1.5 py-0.5 text-left text-[#334155] hover:bg-white">
              <RibbonIcon name="Refazer" className="h-3.5 w-3.5" />
              <span>Refazer</span>
            </button>
          </div>
          <button type="button" onClick={() => setActiveTool("Selecionar")} className={`flex h-[58px] w-[72px] cursor-pointer flex-col items-center justify-center rounded font-semibold ${activeTool === "Selecionar" ? "bg-[#1e9e54] text-white" : "bg-[#1e9e54]/90 text-white hover:bg-[#178244]"}`}>
            <RibbonIcon name="Selecionar" className="h-5 w-5" />
            <span className="mt-1">Selecionar</span>
          </button>
          <div className="grid grid-cols-3 gap-x-2 gap-y-0.5 border-r border-[#d5dde5] px-2">
            {["Offset", "Círculo", "Medida", "Linha", "Arco", "+ Point", "Polilinha", "Retângulo", "Join"].map((t) => (
              <button key={t} type="button" onClick={() => setActiveTool(t); const map: Record<string, CadActionType> = { Offset: "offset", "Retângulo": "retangulo", "Círculo": "circulo", Join: "join", Texto: "texto", Hachura: "hachura", Imagem: "imagem", "Cortar imagem": "cortar-imagem", Zoom: "zoom-ext", Regen: "regen", Salvar: "salvar", "Salvar como": "salvar-como", "Copiar Original": "copiar-original", "Colar Original": "colar-original" }; if (map[t]) dispatchCadAction(map[t]);} className={`flex cursor-pointer items-center gap-1.5 rounded px-1.5 py-0.5 text-left text-[#334155] hover:bg-white ${activeTool === t ? "bg-[#e6f6ec] font-semibold text-[#136c39]" : ""}`}>
                <RibbonIcon name={t} className="h-3.5 w-3.5" />
                <span>{t.replace(/^\+\s*/, "")}</span>
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setActiveTool("Texto")} className="flex h-[58px] w-12 cursor-pointer flex-col items-center justify-center rounded text-[#334155] hover:bg-white">
            <RibbonIcon name="Texto" className="h-5 w-5" />
            <span className="mt-1">Texto</span>
          </button>
          <div className="flex flex-col justify-between border-r border-[#d5dde5] pr-2">
            {["Cortar imagem", "Hachura", "Imagem"].map((t) => (
              <button key={t} type="button" onClick={() => setActiveTool(t); const map: Record<string, CadActionType> = { Offset: "offset", "Retângulo": "retangulo", "Círculo": "circulo", Join: "join", Texto: "texto", Hachura: "hachura", Imagem: "imagem", "Cortar imagem": "cortar-imagem", Zoom: "zoom-ext", Regen: "regen", Salvar: "salvar", "Salvar como": "salvar-como", "Copiar Original": "copiar-original", "Colar Original": "colar-original" }; if (map[t]) dispatchCadAction(map[t]);} className="flex cursor-pointer items-center gap-1.5 rounded px-1.5 py-0.5 text-left text-[#334155] hover:bg-white">
                <RibbonIcon name={t} className="h-3.5 w-3.5" />
                <span>{t}</span>
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setOsnapOn((v) => !v); dispatchCadAction("osnap-toggle")} className={`flex h-[58px] w-14 cursor-pointer flex-col items-center justify-center rounded font-semibold ${osnapOn ? "bg-[#1e9e54] text-white" : "border border-[#cbd5e1] bg-white text-[#475569]"}`}>
            <RibbonIcon name="OSNAP" className="h-5 w-5" />
            <span className="mt-1">OSNAP</span>
          </button>
          {["Config.", "Zoom", "Regen"].map((t) => (
            <button key={t} type="button" onClick={() => (t === "Config." ? setActiveModule("configuracoes") : setActiveTool(t); const map: Record<string, CadActionType> = { Offset: "offset", "Retângulo": "retangulo", "Círculo": "circulo", Join: "join", Texto: "texto", Hachura: "hachura", Imagem: "imagem", "Cortar imagem": "cortar-imagem", Zoom: "zoom-ext", Regen: "regen", Salvar: "salvar", "Salvar como": "salvar-como", "Copiar Original": "copiar-original", "Colar Original": "colar-original" }; if (map[t]) dispatchCadAction(map[t]);)} className="flex h-[58px] w-12 cursor-pointer flex-col items-center justify-center rounded text-[#334155] hover:bg-white">
              <RibbonIcon name={t} className="h-5 w-5" />
              <span className="mt-1">{t}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="flex items-stretch gap-1 overflow-x-auto border-b border-[#cbd5e1] px-2 py-1.5">
          {IMPORT_ITEMS.map((item) => (
            <button key={item.label} type="button" onClick={() => triggerImport(item.label, item.accept)} className="flex h-[58px] min-w-[60px] shrink-0 cursor-pointer flex-col items-center justify-center rounded px-1.5 text-center text-[#334155] hover:bg-white">
              <RibbonIcon name={item.label} className="h-5 w-5" />
              <span className="mt-1 leading-tight">{item.label}</span>
            </button>
          ))}
        </div>
      )}
      <div className="flex items-center gap-1.5 bg-[#e9edf1] px-2 py-1 text-[10px]">
        <span className="rounded bg-white px-2 py-0.5 text-[#475569]">Início</span>
        <span className="rounded bg-[#1e9e54] px-2 py-0.5 font-semibold text-white">
          {mode === "desenho" ? "Desenho13*  ×" : "Desenho1*  ×"}
        </span>
        <span className="px-1 font-bold text-[#475569]">+</span>
        {status && <span className="ml-auto font-mono text-[#334155]">{status}</span>}
      </div>
    </div>
  );
}
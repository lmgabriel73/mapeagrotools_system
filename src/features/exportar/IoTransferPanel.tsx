"use client";

import { useState } from "react";
import { useProjectStore } from "@/store";
import { BRAZIL_UTM_ZONES, type BrazilUtmZone } from "@/lib/geo/utm-to-latlon";
import { parseVerticesText } from "@/lib/io/read-txt-csv";
import { parseGeoJsonVertices, parseKmlVertices } from "@/lib/io/read-kml-geojson";
import { parseDxfVertices } from "@/lib/io/read-dxf";
import { parseGpxVertices } from "@/lib/io/read-gpx";
import { parseRw5Vertices } from "@/lib/io/read-rw5";
import { parseOdsXmlVertices } from "@/lib/io/read-ods-xml";
import { buildVerticesDelimited, downloadTextFile } from "@/lib/io/write-txt-csv";
import { buildPolygonDxf } from "@/lib/io/write-dxf";
import { buildPolygonKml, buildSigRiDecimalPolygon } from "@/lib/io/write-kml-sigri";
import { buildPolygonGeoJson } from "@/lib/io/write-geojson";
import { buildPolygonShapefileZip, parseShpVertices } from "@/lib/io/shapefile";

export function IoTransferPanel() {
  const points = useProjectStore((s) => s.points);
  const utmZone = useProjectStore((s) => s.utmZone);
  const setUtmZone = useProjectStore((s) => s.setUtmZone);
  const [rawText, setRawText] = useState("");
  const [msg, setMsg] = useState("Pronto para importar ou exportar.");

  const applyParsed = (parsed: ReturnType<typeof parseVerticesText>, source: string) => {
    if (parsed.length === 0) {
      setMsg(`Nenhum vértice válido encontrado em ${source}.`);
      return;
    }
    const nextMap: Record<string, (typeof parsed)[number]> = {};
    for (const pt of parsed) nextMap[pt.id] = pt;
    useProjectStore.setState({ points: nextMap });
    setMsg(`${parsed.length} vértices importados de ${source} (fuso ${utmZone}).`);
  };

  const handleImportText = () => {
    applyParsed(
      parseVerticesText(rawText),
      "texto (formato: CODIGO;X;Y;Z;METODO;CONFRONTANTE)"
    );
  };

  const handleFile = async (file?: File) => {
    if (!file) return;
    const text = await file.text();
    const lower = file.name.toLowerCase();
    try {
      if (lower.endsWith(".geojson") || lower.endsWith(".json")) {
        applyParsed(parseGeoJsonVertices(text, utmZone), file.name);
        return;
      }
      if (lower.endsWith(".shp")) {
        applyParsed(parseShpVertices(await file.arrayBuffer()), file.name);
        return;
      }
      if (lower.endsWith(".xml")) {
        applyParsed(parseOdsXmlVertices(text), file.name);
        return;
      }
      if (lower.endsWith(".rw5")) {
        applyParsed(parseRw5Vertices(text), file.name);
        return;
      }
      if (lower.endsWith(".gpx")) {
        applyParsed(parseGpxVertices(text, utmZone), file.name);
        return;
      }
      if (lower.endsWith(".dxf")) {
        applyParsed(parseDxfVertices(text), file.name);
        return;
      }
      if (lower.endsWith(".kml")) {
        applyParsed(parseKmlVertices(text, utmZone), file.name);
        return;
      }
      setRawText(text);
      setMsg(`Arquivo carregado: ${file.name}. Clique em "Aplicar importação".`);
    } catch {
      setMsg(`Erro ao ler ${file.name}.`);
    }
  };

  const list = Object.values(points);

  return (
    <div className="mb-3 space-y-2.5 rounded border border-[#d7dde3] bg-[#f8fafc] p-3 text-[11px]">
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={utmZone}
          onChange={(e) => setUtmZone(e.target.value as BrazilUtmZone)}
          className="rounded border border-[#cbd5e1] bg-white px-2 py-1 font-mono"
        >
          {BRAZIL_UTM_ZONES.map((z) => (
            <option key={z} value={z}>
              Fuso {z}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => downloadTextFile("vertices-mapeagrotools.txt", buildVerticesDelimited(list, "\t"))}
          className="cursor-pointer rounded bg-[#1e9e54] px-2.5 py-1 font-semibold text-white hover:bg-[#178244]"
        >
          Exportar TXT (4/3 dec.)
        </button>
        <button
          type="button"
          onClick={() => downloadTextFile("vertices-mapeagrotools.csv", buildVerticesDelimited(list, ";"), "text/csv;charset=utf-8")}
          className="cursor-pointer rounded bg-[#264653] px-2.5 py-1 font-semibold text-white hover:bg-[#1d3540]"
        >
          Exportar CSV (Excel)
        </button>
        <button
          type="button"
          onClick={() => downloadTextFile("perimetro-mapeagrotools.dxf", buildPolygonDxf(list), "application/dxf")}
          className="cursor-pointer rounded border border-[#cbd5e1] bg-white px-2.5 py-1 font-semibold text-[#1e293b] hover:bg-[#eef2f5]"
        >
          Exportar DXF
        </button>
        <button
          type="button"
          onClick={() => downloadTextFile("perimetro-mapeagrotools.kml", buildPolygonKml(list, utmZone), "application/vnd.google-earth.kml+xml")}
          className="cursor-pointer rounded border border-[#264653] bg-white px-2.5 py-1 font-semibold text-[#264653] hover:bg-[#e6eff2]"
        >
          Exportar KML
        </button>
        <button
          type="button"
          onClick={() => downloadTextFile("perimetro-mapeagrotools.geojson", buildPolygonGeoJson(list, utmZone), "application/geo+json;charset=utf-8")}
          className="cursor-pointer rounded border border-[#264653] bg-white px-2.5 py-1 font-semibold text-[#264653] hover:bg-[#e6eff2]"
        >
          Exportar GeoJSON
        </button>
        <button
          type="button"
          onClick={() => {
            const zip = buildPolygonShapefileZip(list, utmZone);
            if (!zip) return;
            const url = URL.createObjectURL(zip);
            const a = document.createElement("a");
            a.href = url;
            a.download = "perimetro-mapeagrotools-sirgas-" + utmZone + ".zip";
            a.click();
            URL.revokeObjectURL(url);
          }}
          className="cursor-pointer rounded border border-[#264653] bg-white px-2.5 py-1 font-semibold text-[#264653] hover:bg-[#e6eff2]"
        >
          Exportar Shapefile (.zip)
        </button>
        <button
          type="button"
          onClick={() => downloadTextFile("sig-ri-onr.txt", buildSigRiDecimalPolygon(list, utmZone))}
          className="cursor-pointer rounded border border-[#1e9e54] bg-white px-2.5 py-1 font-semibold text-[#136c39] hover:bg-[#e6f6ec]"
        >
          Exportar SIG-RI (ONR)
        </button>
      </div>

      <div className="space-y-1.5 border-t border-[#e2e8f0] pt-2">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="file"
            accept=".txt,.csv,.xml,.rw5,.dxf,.shp,.gpx,.kml,.geojson,.json"
            onChange={(e) => handleFile(e.target.files?.[0])}
            className="text-[10.5px]"
          />
          <button
            type="button"
            onClick={handleImportText}
            className="cursor-pointer rounded border border-[#1e9e54] bg-[#e6f6ec] px-2.5 py-0.5 font-semibold text-[#136c39]"
          >
            Aplicar importação
          </button>
        </div>
        <textarea
          rows={3}
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          placeholder="AKOP-M-0001;778240.0000;7348285.6200;842.150;PG1;Matr. 14.210"
          className="w-full rounded border border-[#cbd5e1] bg-white p-1.5 font-mono text-[10.5px]"
        />
        <div className="font-mono text-[10px] text-[#475569]">{msg}</div>
      </div>
    </div>
  );
}





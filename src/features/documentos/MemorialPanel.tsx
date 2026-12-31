"use client";

import { useState } from "react";
import { useProjectStore } from "@/store";
import { computePolygonMetrics, formatDms } from "@/lib/geo/metrics";
import { formatXY, formatZ } from "@/lib/geo/format";
import { downloadTextFile } from "@/lib/io/write-txt-csv";
import { buildSigefPerimeterTableXml } from "@/lib/io/write-ods-xml";

export function MemorialPanel() {
  const points = useProjectStore((s) => s.points);
  const cadastro = useProjectStore((s) => s.cadastro);
  const updateCadastro = useProjectStore((s) => s.updateCadastro);
  const [sheetName, setSheetName] = useState("perimetro_1");
  const [copiedMsg, setCopiedMsg] = useState("");
  const list = Object.values(points);
  const { ordered, areaM2, areaHa, perimeterM, segments } = computePolygonMetrics(list);

  const buildMemorial = () => {
    if (ordered.length < 3) return "Adicione ao menos 3 vértices para gerar o memorial.";
    const start = ordered[0];
    const trechos = ordered.map((pt, i) => {
      const seg = segments[i];
      const conf = seg.confrontante || "confrontante não informado";
      return (
        `deste segue confrontando com ${conf}, com azimute de ${formatDms(seg.azimuthDeg)} ` +
        `e distância de ${formatXY(seg.distanceM)} m até o vértice ${seg.to}`
      );
    });

    return [
      "MEMORIAL DESCRITIVO — SIRGAS 2000",
      `Imóvel: ${cadastro.imovel} | Matrícula: ${cadastro.matricula || "-"} | Município: ${cadastro.municipio}`,
      `Proprietário: ${cadastro.proprietario || "-"} | RT: ${cadastro.rtNome || "-"} (${cadastro.rtRegistro || "-"})`,
      `Área: ${formatXY(areaM2)} m² (${formatXY(areaHa)} ha) | Perímetro: ${formatXY(perimeterM)} m`,
      "",
      `Inicia-se a descrição deste perímetro no vértice ${start.code} ` +
        `(mais ao norte/oeste, sentido horário), de coordenadas E ${formatXY(start.x)} m, ` +
        `N ${formatXY(start.y)} m e altitude Z ${formatZ(start.z)} m; ` +
        trechos.join("; ") +
        `, ponto inicial da descrição deste perímetro.`,
    ].join("\r\n");
  };

  const buildAnalitica = () => {
    const header = "DE;PARA;E_INICIO;N_INICIO;Z_INICIO;AZIMUTE;DISTANCIA_M;DELTA_Z_M;CONFRONTANTE";
    const rows = ordered.map((pt, i) => {
      const s = segments[i];
      return [
        pt.code,
        s.to,
        formatXY(pt.x),
        formatXY(pt.y),
        formatZ(pt.z),
        formatDms(s.azimuthDeg),
        formatXY(s.distanceM),
        formatZ(s.deltaZ),
        s.confrontante,
      ].join(";");
    });
    return [header, ...rows].join("\r\n");
  };

  const preview = buildMemorial();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(preview);
      setCopiedMsg("Memorial copiado.");
    } catch {
      const ta = document.createElement("textarea");
      ta.value = preview;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopiedMsg("Memorial copiado.");
    }
  };

  return (
    <div className="mb-3 space-y-2 rounded border border-[#cfd8e3] bg-[#f4f7fa] p-3 text-[11px]">
      <div className="flex flex-wrap items-end gap-2">
        <label className="flex flex-col">
          Imóvel
          <input value={cadastro.imovel} onChange={(e) => updateCadastro({ imovel: e.target.value })} className="mt-0.5 w-40 rounded border border-[#cbd5e1] bg-white px-2 py-0.5" />
        </label>
        <label className="flex flex-col">
          Matrícula
          <input value={cadastro.matricula} onChange={(e) => updateCadastro({ matricula: e.target.value })} className="mt-0.5 w-24 rounded border border-[#cbd5e1] bg-white px-2 py-0.5" />
        </label>
        <label className="flex flex-col">
          Município / UF
          <input value={cadastro.municipio} onChange={(e) => updateCadastro({ municipio: e.target.value })} className="mt-0.5 w-32 rounded border border-[#cbd5e1] bg-white px-2 py-0.5" />
        </label>
        <label className="flex flex-col">
          Proprietário
          <input value={cadastro.proprietario} onChange={(e) => updateCadastro({ proprietario: e.target.value })} className="mt-0.5 w-40 rounded border border-[#cbd5e1] bg-white px-2 py-0.5" />
        </label>
        <label className="flex flex-col">
          RT
          <input value={cadastro.rtNome} onChange={(e) => updateCadastro({ rtNome: e.target.value })} className="mt-0.5 w-36 rounded border border-[#cbd5e1] bg-white px-2 py-0.5" />
        </label>
        <label className="flex flex-col font-mono">
          CREA / CFT
          <input value={cadastro.rtRegistro} onChange={(e) => updateCadastro({ rtRegistro: e.target.value })} className="mt-0.5 w-28 rounded border border-[#cbd5e1] bg-white px-2 py-0.5" />
        </label>
        <label className="flex flex-col font-mono">
          Aba ODS
          <input value={sheetName} onChange={(e) => setSheetName(e.target.value)} className="mt-0.5 w-24 rounded border border-[#cbd5e1] bg-white px-2 py-0.5" />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="cursor-pointer rounded border border-[#1e9e54] bg-white px-2.5 py-1 font-semibold text-[#136c39] hover:bg-[#e6f6ec]"
        >
          Copiar memorial
        </button>
        <button
          type="button"
          onClick={() => downloadTextFile("memorial-descritivo.txt", preview)}
          className="cursor-pointer rounded bg-[#1e9e54] px-2.5 py-1 font-semibold text-white hover:bg-[#178244]"
        >
          Baixar memorial (.txt)
        </button>
        <button
          type="button"
          onClick={() => downloadTextFile("tabela-analitica.csv", buildAnalitica(), "text/csv;charset=utf-8")}
          className="cursor-pointer rounded bg-[#264653] px-2.5 py-1 font-semibold text-white hover:bg-[#1d3540]"
        >
          Baixar tabela analítica (.csv)
        </button>
        <button
          type="button"
          onClick={() =>
            downloadTextFile(
              `${sheetName || "perimetro_1"}.xml`,
              buildSigefPerimeterTableXml(list, sheetName || "perimetro_1"),
              "application/xml;charset=utf-8"
            )
          }
          className="cursor-pointer rounded border border-[#264653] bg-white px-2.5 py-1 font-semibold text-[#264653] hover:bg-[#e6eff2]"
        >
          Baixar XML ODS ({sheetName || "perimetro_1"})
        </button>
        {copiedMsg && (
          <span className="font-mono text-[10px] text-[#475569]">{copiedMsg}</span>
        )}
      </div>
      <textarea
        readOnly
        rows={6}
        value={preview}
        className="w-full rounded border border-[#cbd5e1] bg-white p-2 font-mono text-[10.5px]"
      />
    </div>
  );
}

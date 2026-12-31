"use client";

import { useState } from "react";
import { useProjectStore } from "@/store";
import { computePolygonMetrics } from "@/lib/geo/metrics";
import { formatXY, formatZ } from "@/lib/geo/format";
import { downloadTextFile } from "@/lib/io/write-txt-csv";

type DocKind = "requerimento" | "laudo";

export function RequerimentoLaudoPanel() {
  const points = useProjectStore((s) => s.points);
  const cadastro = useProjectStore((s) => s.cadastro);
  const utmZone = useProjectStore((s) => s.utmZone);
  const [docKind, setDocKind] = useState<DocKind>("requerimento");
  const [copiedMsg, setCopiedMsg] = useState("");

  const { ordered, areaM2, areaHa, perimeterM, segments } = computePolygonMetrics(
    Object.values(points)
  );
  const confrontantes = Array.from(
    new Set(segments.map((s) => s.confrontante.trim()).filter(Boolean))
  );

  const buildText = () => {
    if (ordered.length < 3) {
      return "Informe ao menos 3 vértices para gerar o requerimento ou laudo técnico.";
    }

    const start = ordered[0];
    const refLine =
      `Vértice inicial (mais ao norte/oeste, sentido horário): ${start.code} ` +
      `(E ${formatXY(start.x)} m, N ${formatXY(start.y)} m, Z ${formatZ(start.z)} m)`;

    if (docKind === "requerimento") {
      return [
        "REQUERIMENTO AO OFICIAL DE REGISTRO DE IMÓVEIS",
        `Comarca / Município: ${cadastro.municipio}`,
        `Imóvel: ${cadastro.imovel} | Matrícula: ${cadastro.matricula || "-"}`,
        `Requerente (Proprietário): ${cadastro.proprietario || "-"}`,
        "",
        `Requer a averbação/retificação da descrição perimétrica do imóvel acima identificado, ` +
          `referenciado ao sistema SIRGAS 2000 / UTM Fuso ${utmZone}, com área total de ` +
          `${formatXY(areaM2)} m² (${formatXY(areaHa)} ha) e perímetro de ${formatXY(perimeterM)} m, ` +
          `conforme planta, memorial descritivo e planilha técnica elaborados por ` +
          `${cadastro.rtNome || "-"} (${cadastro.rtRegistro || "-"}).`,
        refLine,
        `Confrontantes listados: ${confrontantes.length > 0 ? confrontantes.join(", ") : "-"}.`,
        "",
        "________________________________________",
        `Assinatura — ${cadastro.proprietario || "Proprietário"}`,
      ].join("\r\n");
    }

    return [
      "LAUDO TÉCNICO DE LEVANTAMENTO TOPOGRÁFICO / GEORREFERENCIAMENTO",
      `Sistema Geodésico: SIRGAS 2000 | Projeção: UTM Fuso ${utmZone}`,
      `Imóvel: ${cadastro.imovel} | Matrícula: ${cadastro.matricula || "-"} | Município: ${cadastro.municipio}`,
      `Proprietário: ${cadastro.proprietario || "-"}`,
      `Responsável Técnico: ${cadastro.rtNome || "-"} (${cadastro.rtRegistro || "-"})`,
      `Vértices: ${ordered.length} | Área: ${formatXY(areaM2)} m² (${formatXY(areaHa)} ha) | Perímetro: ${formatXY(perimeterM)} m`,
      refLine,
      "",
      "Atesta-se que os limites levantados respeitam as divisas consolidadas em campo, " +
        "com coordenadas planas expressas com 4 casas decimais e altitudes com 3 casas decimais.",
      "",
      "________________________________________",
      `Responsável Técnico — ${cadastro.rtNome || "-"} (${cadastro.rtRegistro || "-"})`,
    ].join("\r\n");
  };

  const preview = buildText();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(preview);
      setCopiedMsg("Texto copiado.");
    } catch {
      const ta = document.createElement("textarea");
      ta.value = preview;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopiedMsg("Texto copiado.");
    }
  };

  return (
    <div className="mb-3 space-y-2 rounded border border-[#cfd8e3] bg-[#f4f7fa] p-3 text-[11px]">
      <div className="flex flex-wrap items-center gap-2">
        <strong className="text-[#1f2933]">Cartório / Laudo:</strong>
        <select
          value={docKind}
          onChange={(e) => {
            setDocKind(e.target.value as DocKind);
            setCopiedMsg("");
          }}
          className="rounded border border-[#cbd5e1] bg-white px-2 py-0.5"
        >
          <option value="requerimento">Requerimento ao Cartório</option>
          <option value="laudo">Laudo Técnico</option>
        </select>
        <button
          type="button"
          onClick={handleCopy}
          className="cursor-pointer rounded border border-[#264653] bg-white px-2.5 py-1 font-semibold text-[#264653] hover:bg-[#e6eff2]"
        >
          Copiar documento
        </button>
        <button
          type="button"
          onClick={() =>
            downloadTextFile(
              docKind === "requerimento"
                ? "requerimento-cartorio.txt"
                : "laudo-tecnico.txt",
              preview
            )
          }
          className="cursor-pointer rounded bg-[#1e9e54] px-2.5 py-1 font-semibold text-white hover:bg-[#178244]"
        >
          Baixar documento (.txt)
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

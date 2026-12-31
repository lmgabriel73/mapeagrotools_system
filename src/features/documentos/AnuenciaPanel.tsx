"use client";

import { useState } from "react";
import { useProjectStore } from "@/store";
import { computePolygonMetrics, formatDms } from "@/lib/geo/metrics";
import { formatXY, formatZ } from "@/lib/geo/format";
import { downloadTextFile } from "@/lib/io/write-txt-csv";
import { buildAnuenciaCroquiSvg } from "@/features/documentos/anuencia-croqui";

export function AnuenciaPanel() {
  const points = useProjectStore((s) => s.points);
  const cadastro = useProjectStore((s) => s.cadastro);
  const utmZone = useProjectStore((s) => s.utmZone);
  const [selected, setSelected] = useState("");
  const [copiedMsg, setCopiedMsg] = useState("");

  const { ordered, segments } = computePolygonMetrics(Object.values(points));
  const confrontantes = Array.from(
    new Set(segments.map((s) => s.confrontante.trim()).filter(Boolean))
  );
  const activeConf = confrontantes.includes(selected)
    ? selected
    : confrontantes[0] ?? "";

  const slug =
    activeConf.toLowerCase().replace(/[^a-z0-9]+/gi, "-") || "confrontante";
  const croquiSvg = buildAnuenciaCroquiSvg(ordered, segments, activeConf, utmZone);

  const buildTermo = () => {
    if (ordered.length < 3 || !activeConf) {
      return "Informe ao menos 3 vértices e preencha a coluna Confrontante na tabela.";
    }

    const trechos = ordered
      .map((pt, i) => ({ pt, next: ordered[(i + 1) % ordered.length], seg: segments[i] }))
      .filter(({ seg }) => seg.confrontante.trim() === activeConf)
      .map(
        ({ pt, next, seg }, idx) =>
          `${idx + 1}) De ${pt.code} (E ${formatXY(pt.x)} m, N ${formatXY(pt.y)} m, Z ${formatZ(pt.z)} m) ` +
          `até ${next.code} (E ${formatXY(next.x)} m, N ${formatXY(next.y)} m, Z ${formatZ(next.z)} m) — ` +
          `Az ${formatDms(seg.azimuthDeg)} | Dist ${formatXY(seg.distanceM)} m`
      );

    return [
      "TERMO DE ANUÊNCIA DE CONFRONTANTE — SIRGAS 2000",
      `Sistema: SIRGAS 2000 / UTM Fuso ${utmZone}`,
      `Imóvel: ${cadastro.imovel} | Matrícula: ${cadastro.matricula || "-"} | Município: ${cadastro.municipio}`,
      `Proprietário requerente: ${cadastro.proprietario || "-"}`,
      `Responsável Técnico: ${cadastro.rtNome || "-"} (${cadastro.rtRegistro || "-"})`,
      `Confrontante anuente: ${activeConf}`,
      "",
      "Declaro reconhecer e concordar com os limites comuns abaixo (ordem horária a partir do vértice mais ao norte/oeste):",
      ...trechos,
      "",
      "________________________________________",
      `Assinatura — ${activeConf}`,
    ].join("\r\n");
  };

  const preview = buildTermo();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(preview);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = preview;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopiedMsg("Termo copiado.");
  };

  return (
    <div className="mb-3 space-y-2 rounded border border-[#cfd8e3] bg-[#f4f7fa] p-3 text-[11px]">
      <div className="flex flex-wrap items-center gap-2">
        <strong className="text-[#1f2933]">Termo de Anuência:</strong>
        <select
          value={activeConf}
          onChange={(e) => {
            setSelected(e.target.value);
            setCopiedMsg("");
          }}
          className="rounded border border-[#cbd5e1] bg-white px-2 py-0.5"
        >
          {confrontantes.length === 0 && <option value="">Sem confrontantes</option>}
          {confrontantes.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={handleCopy}
          className="cursor-pointer rounded border border-[#264653] bg-white px-2.5 py-1 font-semibold text-[#264653] hover:bg-[#e6eff2]"
        >
          Copiar termo
        </button>
        <button
          type="button"
          onClick={() => downloadTextFile(`termo-anuencia-${slug}.txt`, preview)}
          className="cursor-pointer rounded bg-[#264653] px-2.5 py-1 font-semibold text-white hover:bg-[#1d3540]"
        >
          Baixar termo (.txt)
        </button>
        <button
          type="button"
          onClick={() =>
            downloadTextFile(
              `croqui-anuencia-${slug}.svg`,
              croquiSvg,
              "image/svg+xml;charset=utf-8"
            )
          }
          className="cursor-pointer rounded border border-[#1e9e54] bg-white px-2.5 py-1 font-semibold text-[#136c39] hover:bg-[#e6f6ec]"
        >
          Baixar croqui (.svg)
        </button>
        {copiedMsg && (
          <span className="font-mono text-[10px] text-[#475569]">{copiedMsg}</span>
        )}
      </div>
      {ordered.length >= 3 && activeConf && (
        <div
          className="overflow-x-auto rounded border border-[#cbd5e1] bg-white p-1"
          dangerouslySetInnerHTML={{ __html: croquiSvg }}
        />
      )}
      <textarea
        readOnly
        rows={6}
        value={preview}
        className="w-full rounded border border-[#cbd5e1] bg-white p-2 font-mono text-[10.5px]"
      />
    </div>
  );
}
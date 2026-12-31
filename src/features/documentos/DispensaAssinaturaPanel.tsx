"use client";

import { useState } from "react";
import { useProjectStore } from "@/store";
import { computePolygonMetrics, formatDms } from "@/lib/geo/metrics";
import { formatXY, formatZ } from "@/lib/geo/format";
import { downloadTextFile } from "@/lib/io/write-txt-csv";

const MOTIVOS = [
  "Divisa materializada e respeitada em campo sem alteração de posse (art. 213, § 10, da Lei nº 6.015/1973)",
  "Confrontante já certificado no SIGEF com vértices comuns coincidentes",
  "Confrontação com faixa de domínio de estrada pública / recurso hídrico",
];

export function DispensaAssinaturaPanel() {
  const points = useProjectStore((s) => s.points);
  const cadastro = useProjectStore((s) => s.cadastro);
  const utmZone = useProjectStore((s) => s.utmZone);
  const [selected, setSelected] = useState("");
  const [motivo, setMotivo] = useState(MOTIVOS[0]);
  const [copiedMsg, setCopiedMsg] = useState("");

  const { ordered, segments } = computePolygonMetrics(Object.values(points));
  const confrontantes = Array.from(
    new Set(segments.map((s) => s.confrontante.trim()).filter(Boolean))
  );
  const activeConf = confrontantes.includes(selected)
    ? selected
    : confrontantes[0] ?? "";

  const buildTexto = () => {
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
      "DECLARAÇÃO TÉCNICA DE DISPENSA DE ASSINATURA DE CONFRONTANTE",
      `Sistema: SIRGAS 2000 / UTM Fuso ${utmZone}`,
      `Imóvel: ${cadastro.imovel} | Matrícula: ${cadastro.matricula || "-"} | Município: ${cadastro.municipio}`,
      `Proprietário requerente: ${cadastro.proprietario || "-"}`,
      `Responsável Técnico: ${cadastro.rtNome || "-"} (${cadastro.rtRegistro || "-"})`,
      `Confrontante envolvido: ${activeConf}`,
      `Enquadramento: ${motivo}`,
      "",
      "Trechos confrontantes (ordem horária a partir do vértice mais ao norte/oeste):",
      ...trechos,
      "",
      "Atesto, sob responsabilidade técnica, a inexistência de avanço sobre imóvel lindeiro nos trechos acima.",
      "",
      "________________________________________",
      `Responsável Técnico — ${cadastro.rtNome || "-"} (${cadastro.rtRegistro || "-"})`,
    ].join("\r\n");
  };

  const preview = buildTexto();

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
    setCopiedMsg("Declaração copiada.");
  };

  return (
    <div className="mb-3 space-y-2 rounded border border-[#cfd8e3] bg-[#f4f7fa] p-3 text-[11px]">
      <div className="flex flex-wrap items-center gap-2">
        <strong className="text-[#1f2933]">Dispensa de Assinatura:</strong>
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
        <select
          value={motivo}
          onChange={(e) => setMotivo(e.target.value)}
          className="max-w-xs rounded border border-[#cbd5e1] bg-white px-2 py-0.5"
        >
          {MOTIVOS.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={handleCopy}
          className="cursor-pointer rounded border border-[#264653] bg-white px-2.5 py-1 font-semibold text-[#264653] hover:bg-[#e6eff2]"
        >
          Copiar dispensa
        </button>
        <button
          type="button"
          onClick={() => {
            const slug = activeConf.toLowerCase().replace(/[^a-z0-9]+/gi, "-") || "confrontante";
            downloadTextFile(`dispensa-assinatura-${slug}.txt`, preview);
          }}
          className="cursor-pointer rounded bg-[#264653] px-2.5 py-1 font-semibold text-white hover:bg-[#1d3540]"
        >
          Baixar dispensa (.txt)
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
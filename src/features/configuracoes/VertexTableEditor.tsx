"use client";

import { useState } from "react";
import { useProjectStore } from "@/store";
import { formatXY, formatZ } from "@/lib/geo/format";
import { normalizePolygon } from "@/lib/geo/normalize-polygon";
import { buildVerticesDelimited } from "@/lib/io/write-txt-csv";

const METHODS = ["PG1", "PG6", "PG9", "PT7", "PT8", "PA1", "PA2"];

export function VertexTableEditor() {
  const points = useProjectStore((s) => s.points);
  const upsertPoint = useProjectStore((s) => s.upsertPoint);
  const updatePoint = useProjectStore((s) => s.updatePoint);
  const removePoint = useProjectStore((s) => s.removePoint);
  const [copiedMsg, setCopiedMsg] = useState("");
  const ordered = normalizePolygon(Object.values(points));

  const handleNum = (id: string, field: "x" | "y" | "z", raw: string) => {
    const parsed = Number(raw.replace(",", "."));
    if (Number.isFinite(parsed)) updatePoint(id, { [field]: parsed });
  };

  const handleAdd = () => {
    const last = ordered[ordered.length - 1];
    const seq = String(ordered.length + 1).padStart(4, "0");
    upsertPoint({
      id: `p-${Date.now()}`,
      code: `AKOP-P-${seq}`,
      x: last ? last.x + 15.0 : 778240.0,
      y: last ? last.y - 10.0 : 7348285.62,
      z: last ? last.z : 840.0,
      method: "PG6",
      confrontante: last?.confrontante ?? "",
    });
  };

  const handleCopyTable = async () => {
    const tsv = buildVerticesDelimited(Object.values(points), "\t");
    await navigator.clipboard.writeText(tsv);
    setCopiedMsg(`${ordered.length} vértices copiados (4/3 dec.).`);
  };

  return (
    <div className="space-y-2 overflow-x-auto">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleAdd}
          className="cursor-pointer rounded bg-[#1e9e54] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#178244]"
        >
          + Adicionar vértice
        </button>
        <button
          type="button"
          onClick={handleCopyTable}
          className="cursor-pointer rounded border border-[#264653] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#264653] hover:bg-[#e6eff2]"
        >
          Copiar tabela (TSV)
        </button>
        {copiedMsg && (
          <span className="font-mono text-[10px] text-[#475569]">{copiedMsg}</span>
        )}
      </div>

      <table className="w-full max-w-4xl border-collapse font-mono text-[11px]">
        <thead>
          <tr className="border-b border-[#d7dde3] bg-[#f1f5f8] text-left">
            <th className="p-1.5"># / Vértice</th>
            <th className="p-1.5">X (E)</th>
            <th className="p-1.5">Y (N)</th>
            <th className="p-1.5">Z (h)</th>
            <th className="p-1.5">Método</th>
            <th className="p-1.5">Confrontante</th>
            <th className="p-1.5">Ação</th>
          </tr>
        </thead>
        <tbody>
          {ordered.map((pt, i) => (
            <tr key={pt.id} className="border-b border-[#e6ebef]">
              <td className="p-1 whitespace-nowrap">
                <span className="mr-1 font-semibold">{i + 1}.</span>
                <input
                  type="text"
                  value={pt.code}
                  onChange={(e) => updatePoint(pt.id, { code: e.target.value })}
                  className="w-32 rounded border border-[#d7dde3] px-1.5 py-0.5 font-semibold"
                />
              </td>
              <td className="p-1">
                <input
                  type="text"
                  defaultValue={formatXY(pt.x)}
                  key={`${pt.id}-x-${pt.x}`}
                  onBlur={(e) => handleNum(pt.id, "x", e.target.value)}
                  className="w-28 rounded border border-[#d7dde3] px-1.5 py-0.5"
                />
              </td>
              <td className="p-1">
                <input
                  type="text"
                  defaultValue={formatXY(pt.y)}
                  key={`${pt.id}-y-${pt.y}`}
                  onBlur={(e) => handleNum(pt.id, "y", e.target.value)}
                  className="w-32 rounded border border-[#d7dde3] px-1.5 py-0.5"
                />
              </td>
              <td className="p-1">
                <input
                  type="text"
                  defaultValue={formatZ(pt.z)}
                  key={`${pt.id}-z-${pt.z}`}
                  onBlur={(e) => handleNum(pt.id, "z", e.target.value)}
                  className="w-24 rounded border border-[#d7dde3] px-1.5 py-0.5"
                />
              </td>
              <td className="p-1">
                <select
                  value={pt.method ?? ""}
                  onChange={(e) =>
                    updatePoint(pt.id, { method: e.target.value || undefined })
                  }
                  className="rounded border border-[#d7dde3] bg-white px-1.5 py-0.5"
                >
                  <option value="">--</option>
                  {METHODS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </td>
              <td className="p-1">
                <input
                  type="text"
                  value={pt.confrontante ?? ""}
                  onChange={(e) => updatePoint(pt.id, { confrontante: e.target.value })}
                  className="w-36 rounded border border-[#d7dde3] px-1.5 py-0.5 font-sans"
                />
              </td>
              <td className="p-1">
                <button
                  type="button"
                  onClick={() => removePoint(pt.id)}
                  className="cursor-pointer rounded border border-[#fecaca] bg-[#fef2f2] px-2 py-0.5 font-sans text-[10px] font-medium text-[#b91c1c] hover:bg-[#fee2e2]"
                >
                  Remover
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

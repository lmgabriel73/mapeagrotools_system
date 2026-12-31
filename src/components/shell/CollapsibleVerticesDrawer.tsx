"use client";

import { useState, type ReactNode } from "react";

export function CollapsibleVerticesDrawer({
  children,
  defaultOpen = false,
}: {
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="mb-3 flex overflow-hidden rounded border border-[#b8c4cf] bg-white">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        title="Recolher ou expandir tabela de VÉRTICES"
        className="flex min-h-[112px] w-6 shrink-0 cursor-pointer items-center justify-center border-r border-[#14532d] bg-[#1e9e54] py-2 text-[10px] font-bold tracking-widest text-white select-none hover:bg-[#178244]"
        style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
      >
        VÉRTICES
      </button>
      {open ? (
        <div className="min-w-0 flex-1 overflow-x-auto p-2">{children}</div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex flex-1 cursor-pointer items-center px-3 py-2 text-left font-mono text-[10.5px] text-[#475569] hover:bg-[#f8fafc]"
        >
          Tabela de vértices recolhida (+ Adicionar vértice) — clique na aba VÉRTICES para expandir.
        </button>
      )}
    </div>
  );
}
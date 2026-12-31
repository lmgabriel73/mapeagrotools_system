"use client";

import { useProjectStore } from "@/store";
import { AuthBar } from "@/components/shell/AuthBar";
import { ProjectSyncBar } from "@/components/shell/ProjectSyncBar";
import { ValidationSummary } from "@/features/sala-tecnica/ValidationSummary";
import { TechnicalSheetPanel } from "@/features/sala-tecnica/TechnicalSheetPanel";
import { GlebaSplitPanel } from "@/features/sala-tecnica/GlebaSplitPanel";
import { LotesQuadraPanel } from "@/features/sala-tecnica/LotesQuadraPanel";
import { SegmentsTablePanel } from "@/features/sala-tecnica/SegmentsTablePanel";
import { DesenhoImportarRibbon } from "@/components/shell/DesenhoImportarRibbon";
import { CadSideToolbar } from "@/features/desenho/CadSideToolbar";
import { PolygonCadCanvas } from "@/features/desenho/PolygonCadCanvas";
import { VirtualVertexPanel } from "@/features/calculos/VirtualVertexPanel";
import { IntersectionPa2Panel } from "@/features/calculos/IntersectionPa2Panel";
import { ReconstituicaoPanel } from "@/features/reconstituicao/ReconstituicaoPanel";
import { MemorialPanel } from "@/features/documentos/MemorialPanel";
import { AnuenciaPanel } from "@/features/documentos/AnuenciaPanel";
import { RequerimentoLaudoPanel } from "@/features/documentos/RequerimentoLaudoPanel";
import { DispensaAssinaturaPanel } from "@/features/documentos/DispensaAssinaturaPanel";
import { UrbanRenamePanel } from "@/features/documentos/urbano/UrbanRenamePanel";
import { UrbanCurvePanel } from "@/features/documentos/urbano/UrbanCurvePanel";
import { IoTransferPanel } from "@/features/exportar/IoTransferPanel";
import { AccessRequestsPanel } from "@/features/configuracoes/AccessRequestsPanel";
import { CollapsibleVerticesDrawer } from "@/components/shell/CollapsibleVerticesDrawer";
import { VertexTableEditor } from "@/features/configuracoes/VertexTableEditor";
import { RtkDeltaPanel } from "@/features/ajustamento-rtk/RtkDeltaPanel";
import { MODULE_RIBBONS } from "@/features/registry";

export function WorkspaceView() {
  const activeModule = useProjectStore((s) => s.activeModule);
  const activeTool = useProjectStore((s) => s.activeTool);
  const groups = MODULE_RIBBONS[activeModule];

  return (
    <main className="overflow-y-auto bg-white p-4">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#e6ebef] pb-2">
        <div>
          <h1 className="text-sm font-bold text-[#1f2933]">
            MapeagroTools — Engenharia e Agrimensura Rural
          </h1>
          <p className="text-xs text-[#5c6873]">
            Módulo: <strong>{activeModule.toUpperCase()}</strong> | Ferramenta:{" "}
            <strong>{activeTool}</strong>
          </p>
        </div>
        <span className="rounded bg-[#eef2f6] px-2 py-0.5 font-mono text-[10.5px] text-[#334155]">
          {groups.length} grupos ativos no estado compartilhado
        </span>
      </div>

      <AuthBar />
      <ProjectSyncBar />
      <ValidationSummary />

      {activeModule === "desenho" && (<PolygonCadCanvas />)}
      {activeModule === "sala-tecnica" && (
        <>
          <GlebaSplitPanel />
          <LotesQuadraPanel />
          <TechnicalSheetPanel />
          <SegmentsTablePanel />
        </>
      )}
      {activeModule === "calculos" && (<><VirtualVertexPanel /><IntersectionPa2Panel /></>)}
      {activeModule === "reconstituicao" && <ReconstituicaoPanel />}
      {activeModule === "documentos" && (
        <>
          <UrbanRenamePanel />
          <UrbanCurvePanel />
          <MemorialPanel />
          <AnuenciaPanel />
          <RequerimentoLaudoPanel />
          <DispensaAssinaturaPanel />
        </>
      )}
      {activeModule === "ajustamento-rtk" && <RtkDeltaPanel />}
      {(activeModule === "importar" || activeModule === "exportar") && (
        <IoTransferPanel />
      )}
      {activeModule === "configuracoes" && <AccessRequestsPanel />}
      {activeModule !== "desenho" && <CollapsibleVerticesDrawer><VertexTableEditor /></CollapsibleVerticesDrawer>}
    </main>
  );
}


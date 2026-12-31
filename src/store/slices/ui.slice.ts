import type { StateCreator } from "zustand";

export type ModuleId =

  | "desenho" | "importar" | "exportar"
  | "sala-tecnica" | "documentos" | "configuracoes"
  | "calculos" | "ajustamento-rtk" | "reconstituicao";

export const MODULE_TABS: { id: ModuleId; label: string; complementary?: boolean }[] = [
  { id: "desenho", label: "DESENHO" },
  { id: "importar", label: "IMPORTAR" },
  { id: "exportar", label: "EXPORTAR" },
  { id: "sala-tecnica", label: "SALA TÉCNICA" },
  { id: "documentos", label: "DOCUMENTOS" },
  { id: "configuracoes", label: "CONFIGURAÇÕES" },
  { id: "calculos", label: "CÁLCULOS", complementary: true },
  { id: "ajustamento-rtk", label: "AJUSTAMENTO RTK", complementary: true },
  { id: "reconstituicao", label: "RECONSTITUIÇÃO", complementary: true },
];

export interface UiSlice {
  activeModule: ModuleId;
  activeTool: string;
  setActiveModule: (module: ModuleId) => void;
  setActiveTool: (tool: string) => void;
}

export const createUiSlice: StateCreator<UiSlice> = (set) => ({
  activeModule: "desenho",
  activeTool: "Selecionar",
  setActiveModule: (activeModule) => set({ activeModule }),
  setActiveTool: (activeTool) => set({ activeTool }),
});

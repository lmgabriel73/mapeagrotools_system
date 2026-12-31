import type { ModuleId } from "@/store/slices/ui.slice";
import type { MenuGroup } from "@/features/menu-types";
import { DESENHO_MENU } from "@/features/desenho/menu";
import { IMPORTAR_MENU } from "@/features/importar/menu";
import { EXPORTAR_MENU } from "@/features/exportar/menu";
import { SALA_TECNICA_MENU } from "@/features/sala-tecnica/menu";
import { DOCUMENTOS_MENU } from "@/features/documentos/menu";
import { CONFIGURACOES_MENU } from "@/features/configuracoes/menu";
import { CALCULOS_MENU } from "@/features/calculos/menu";
import { AJUSTAMENTO_RTK_MENU } from "@/features/ajustamento-rtk/menu";
import { RECONSTITUICAO_MENU } from "@/features/reconstituicao/menu";

export const MODULE_RIBBONS: Record<ModuleId, MenuGroup[]> = {
  desenho: DESENHO_MENU,
  importar: IMPORTAR_MENU,
  exportar: EXPORTAR_MENU,
  "sala-tecnica": SALA_TECNICA_MENU,
  documentos: DOCUMENTOS_MENU,
  configuracoes: CONFIGURACOES_MENU,
  calculos: CALCULOS_MENU,
  "ajustamento-rtk": AJUSTAMENTO_RTK_MENU,
  reconstituicao: RECONSTITUICAO_MENU,
};

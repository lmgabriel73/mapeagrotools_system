import type { MenuGroup } from "@/features/menu-types";

export const AJUSTAMENTO_RTK_MENU: MenuGroup[] = [
  {
    group: "Correção da Base",
    tools: [
      {
        label: "Translação pelas coordenadas corrigidas no PPP do IBGE",
      },
    ],
  },
  {
    group: "Propagação de Precisão",
    tools: [
      { label: "Soma de sigmas" },
    ],
  },
  {
    group: "Saída",
    tools: [
      { label: "Relatório de ajustamento" },
    ],
  },
];

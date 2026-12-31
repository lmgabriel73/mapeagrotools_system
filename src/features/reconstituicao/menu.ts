import type { MenuGroup } from "@/features/menu-types";

export const RECONSTITUICAO_MENU: MenuGroup[] = [
  {
    group: "Entrada de Dados",
    tools: [
      { label: "Digitação por rumos ou azimutes" },
      { label: "Leitura assistida de memorial" },
    ],
  },
  {
    group: "Arquivo de Projeto",
    tools: [
      { label: "Salvar em .reconstituicao" },
    ],
  },
];

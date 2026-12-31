import type { MenuGroup } from "@/features/menu-types";

export const CALCULOS_MENU: MenuGroup[] = [
  {
    group: "Vértices Virtuais e Altimetria",
    tools: [
      { label: "Ponto interpolado" },
      { label: "PT8", detail: "vértice virtual por alinhamento / interseção" },
      { label: "PA2", detail: "vértice virtual paralelo" },
      { label: "RN", detail: "referência de nível" },
    ],
  },
  {
    group: "Edição Geométrica de Precisão",
    tools: [
      { label: "Estender" },
      { label: "Aparar", detail: "TRIM" },
    ],
  },
];

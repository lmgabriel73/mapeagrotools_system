import type { MenuGroup } from "@/features/menu-types";

export const SALA_TECNICA_MENU: MenuGroup[] = [
  {
    group: "Plantas e Cartografia",
    tools: [
      { label: "Mapa rápido", detail: "um mapa por gleba + mapa total" },
      { label: "Montar folha do mapa", detail: "Layout" },
      { label: "Tabela de coordenadas", detail: "SGL ou UTM" },
      { label: "Malha de coordenadas", detail: "cruzes ou grade" },
      { label: "Planta de situação", detail: "com divisas do IBGE" },
      { label: "Tabela personalizada" },
      { label: "Norte", detail: "rosa dos ventos" },
      { label: "Setas de indicação" },
      { label: "Termos e notas prontos" },
    ],
  },
  {
    group: "Altimetria e Cotagem",
    tools: [
      { label: "Curvas de nível", detail: "com mestras e cotas" },
      { label: "Inserir RN pelas curvas" },
      { label: "ID Ponto", detail: "coordenadas com linha de chamada" },
      { label: "Medida" },
      { label: "Ângulo entre duas retas" },
    ],
  },
  {
    group: "Parcelamento e Conferência",
    tools: [
      { label: "Desmembrar gleba" },
      { label: "Lotes e quadras", detail: "por testada e profundidade" },
      { label: "Cotar e numerar lotes da quadra" },
      { label: "Buscar confrontantes na base local", detail: "CAR, SIGEF e SNCI" },
      { label: "Conferir pendências dos vértices", detail: "pré-ODS" },
    ],
  },
];

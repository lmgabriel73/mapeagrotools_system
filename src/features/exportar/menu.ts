import type { MenuGroup } from "@/features/menu-types";

export const EXPORTAR_MENU: MenuGroup[] = [
  {
    group: "Planta",
    tools: [
      {
        label: "Impressão e PDF",
        subitems: [
          "Folha inteira ou recorte",
          "Cores, preto e branco ou tons de cinza",
        ],
      },
    ],
  },
  {
    group: "CAD e SIG",
    tools: [
      { label: "DXF" },
      { label: "KML", detail: "Google Earth, em latitude e longitude" },
      { label: "Shapefile", detail: "UTM SIRGAS 2000 com tabela de atributos" },
    ],
  },
  {
    group: "Listas e Registros",
    tools: [
      { label: "Vértices em TXT", detail: "campos, ordem, separador e casas decimais" },
      { label: "Vértices em CSV", detail: "Excel" },
      { label: "Polígono em graus decimais para SIG-RI", detail: "Mapa do ONR" },
      { label: "Cópia .geoflux", detail: "projeto inteiro ou apenas seleção" },
    ],
  },
];

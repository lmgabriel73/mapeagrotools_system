import type { MenuGroup } from "@/features/menu-types";

export const IMPORTAR_MENU: MenuGroup[] = [
  {
    group: "Pontos e Cadernetas",
    tools: [
      { label: "TXT de pontos", detail: "mapeamento de colunas, altitude e sigmas" },
      { label: "RW5 da coletora" },
      { label: "PPP do IBGE" },
      { label: "Relatório pós-processado", detail: "XML / XLS" },
    ],
  },
  {
    group: "Planilhas e Coordenadas",
    tools: [
      { label: "CSV do SIGEF", detail: "limite e vértices certificados" },
      { label: "CSV do Excel" },
      { label: "Planilha ODS do SIGEF" },
      { label: "Ins. Coord.", detail: "digitação ou colagem manual" },
    ],
  },
  {
    group: "Memoriais",
    tools: [
      { label: "Memorial / Prévia do SIGEF", detail: "PDF" },
      { label: "Memorial inteligente", detail: "Word ou PDF -> monta poligonal" },
    ],
  },
  {
    group: "CAD, SIG e Projetos",
    tools: [
      { label: "DXF / DWG" },
      { label: "KML", detail: "Google Earth" },
      { label: "GPX", detail: "GPS de navegação" },
      { label: "Shapefile", detail: "CAR e SIG, lendo o .prj" },
      { label: "Imagem" },
      { label: "Projeto .geoflux" },
    ],
  },
];

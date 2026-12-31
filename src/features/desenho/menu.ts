import type { MenuGroup } from "@/features/menu-types";

export const DESENHO_MENU: MenuGroup[] = [
  {
    group: "Arquivo",
    tools: [
      { label: "Novo" },
      { label: "Salvar", detail: "Ctrl+S" },
      { label: "Salvar como" },
      { label: "Abrir", detail: ".geoflux" },
    ],
  },
  {
    group: "Transferência e Histórico",
    tools: [
      { label: "Copiar Original", detail: "mantém coordenadas" },
      { label: "Colar Original", detail: "mantém coordenadas" },
      { label: "Desfazer", detail: "Ctrl+Z" },
      { label: "Refazer", detail: "Ctrl+Y" },
    ],
  },
  {
    group: "Seleção e Geometria",
    tools: [
      { label: "Selecionar" },
      { label: "Offset", detail: "paralela com cópia de pontos no método PA1" },
      { label: "Linha" },
      { label: "Polilinha" },
      { label: "Círculo" },
      { label: "Arco" },
      { label: "Retângulo" },
      { label: "Medida", detail: "distância e azimute" },
      { label: "Point", detail: "vértice numerado no padrão SIGEF" },
      { label: "Join", detail: "unir trechos em polilinha" },
    ],
  },
  {
    group: "Anotação, Imagem e Preenchimento",
    tools: [
      { label: "Texto" },
      { label: "Imagem" },
      { label: "Cortar imagem", detail: "recorte por polígono fechado" },
      { label: "Hachura" },
    ],
  },
  {
    group: "Precisão e Visualização",
    tools: [
      { label: "OSNAP" },
      { label: "Config." },
      { label: "Zoom" },
      { label: "Regen" },
    ],
  },
];

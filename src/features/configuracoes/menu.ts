import type { MenuGroup } from "@/features/menu-types";

export const CONFIGURACOES_MENU: MenuGroup[] = [
  {
    group: "Interface e Desempenho",
    tools: [
      { label: "Cor de fundo do desenho" },
      { label: "Sensibilidade do zoom" },
      { label: "Modo de desempenho", detail: "processador ou placa de vídeo" },
      { label: "Estilo da janela de arquivos" },
      { label: "Escala de botões, textos e painéis" },
      { label: "Restaurar barras de ferramentas" },
      { label: "Exibição do painel Propriedades" },
      { label: "Salvamento automático" },
    ],
  },
  {
    group: "Padrões Técnicos e Pontos",
    tools: [
      { label: "Logo da empresa no carimbo" },
      {
        label: "Desenho e tamanho dos pontos",
        detail: "marco, ponto e virtual — Formatação 3ED",
      },
      {
        label: "Tabela de edição de pontos",
        detail: "nome, tipo, altitude, sigmas, método e confrontante",
      },
      { label: "Trava e destrava de pontos" },
      { label: "Reconhecimento de pontos em blocos CAD", detail: "DXF" },
      { label: "Medidas dinâmicas ao desenhar" },
    ],
  },
];

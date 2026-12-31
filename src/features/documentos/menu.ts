import type { MenuGroup } from "@/features/menu-types";

export const DOCUMENTOS_MENU: MenuGroup[] = [
  {
    group: "Cadastro e SIGEF (Rural)",
    tools: [
      { label: "Banco de dados", detail: "proprietário, imóvel e RT" },
      { label: "Preenchimento da ODS", detail: "identificação e perímetro" },
      { label: "Validação da ODS", detail: "erro por linha e vértice" },
      { label: "Geração da planilha ODS" },
    ],
  },
  {
    group: "Peças Técnicas Rurais (Word e PDF)",
    tools: [
      { label: "Memorial descritivo" },
      { label: "Tabela analítica" },
      { label: "Termo de anuência dos confrontantes", detail: "com croqui" },
      { label: "Requerimento ao cartório" },
      { label: "Laudo técnico" },
      { label: "Dispensa de assinatura do confrontante" },
    ],
  },
  {
    group: "Painel URBANO",
    tools: [
      { label: "Envio da polilinha do lote urbano" },
      { label: "Tabela de lados, orientação e confrontantes" },
      {
        label: "Renomeação de vértices",
        subitems: [
          "Origem",
          "R/U",
          "Aplicar nomenclatura",
          "Botão T",
        ],
      },
      { label: "Suporte a esquina em curva" },
      {
        label: "Peças urbanas",
        detail: "memorial, tabela analítica, anuência, requerimento e laudo",
      },
    ],
  },
];

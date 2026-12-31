import type { StateCreator } from "zustand";

export interface CadastroData {
  imovel: string;
  municipio: string;
  matricula: string;
  proprietario: string;
  rtNome: string;
  rtRegistro: string;
}

export interface CadastroSlice {
  cadastro: CadastroData;
  updateCadastro: (patch: Partial<CadastroData>) => void;
}

export const createCadastroSlice: StateCreator<CadastroSlice> = (set) => ({
  cadastro: {
    imovel: "Fazenda Modelo",
    municipio: "Itapeva - SP",
    matricula: "14.210",
    proprietario: "",
    rtNome: "",
    rtRegistro: "",
  },
  updateCadastro: (patch) =>
    set((s) => ({ cadastro: { ...s.cadastro, ...patch } })),
});

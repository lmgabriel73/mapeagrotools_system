import { create } from "zustand";
import { createPointsSlice, type PointsSlice } from "./slices/points.slice";
import { createUiSlice, type UiSlice } from "./slices/ui.slice";
import { createCadastroSlice, type CadastroSlice } from "./slices/cadastro.slice";

export type ProjectStore = PointsSlice & UiSlice & CadastroSlice;

export const useProjectStore = create<ProjectStore>()((...args) => ({
  ...createPointsSlice(...args),
  ...createUiSlice(...args),
  ...createCadastroSlice(...args),
}));

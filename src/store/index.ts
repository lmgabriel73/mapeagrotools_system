import { create } from "zustand";
import { createPointsSlice, type PointsSlice } from "./slices/points.slice";
import { createUiSlice, type UiSlice } from "./slices/ui.slice";

export type ProjectStore = PointsSlice & UiSlice;

export const useProjectStore = create<ProjectStore>()((...args) => ({
  ...createPointsSlice(...args),
  ...createUiSlice(...args),
}));

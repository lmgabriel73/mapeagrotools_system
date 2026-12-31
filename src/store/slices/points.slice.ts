import type { StateCreator } from "zustand";
import type { CoordPoint } from "@/store/types";

export interface PointsSlice {
  points: Record<string, CoordPoint>;
  upsertPoint: (point: CoordPoint) => void;
  updatePoint: (id: string, patch: Partial<Omit<CoordPoint, "id">>) => void;
  removePoint: (id: string) => void;
  applyRtkDelta: (dx: number, dy: number, dz: number) => void;
}

const INITIAL_POINTS: Record<string, CoordPoint> = {
  "p-1": { id: "p-1", code: "AKOP-M-0001", x: 778240.0, y: 7348285.62, z: 842.15, method: "PG1", confrontante: "Matr. 14.210" },
  "p-2": { id: "p-2", code: "AKOP-P-0002", x: 778412.35, y: 7348190.1, z: 839.42, method: "PG6", confrontante: "Matr. 14.210" },
  "p-3": { id: "p-3", code: "AKOP-P-0003", x: 778365.8, y: 7348015.44, z: 835.08, method: "PG6", confrontante: "Estrada Mun." },
  "p-4": { id: "p-4", code: "AKOP-M-0004", x: 778198.12, y: 7348112.9, z: 840.775, method: "PG1", confrontante: "Matr. 9.845" },
};

export const createPointsSlice: StateCreator<PointsSlice> = (set) => ({
  points: INITIAL_POINTS,
  upsertPoint: (point) =>
    set((s) => ({ points: { ...s.points, [point.id]: point } })),
  updatePoint: (id, patch) =>
    set((s) =>
      s.points[id]
        ? { points: { ...s.points, [id]: { ...s.points[id], ...patch } } }
        : s
    ),
  removePoint: (id) =>
    set((s) => {
      const next = { ...s.points };
      delete next[id];
      return { points: next };
    }),
  applyRtkDelta: (dx, dy, dz) =>
    set((s) => {
      const updated: Record<string, CoordPoint> = {};
      for (const [id, pt] of Object.entries(s.points)) {
        updated[id] = { ...pt, x: pt.x + dx, y: pt.y + dy, z: pt.z + dz };
      }
      return { points: updated };
    }),
});

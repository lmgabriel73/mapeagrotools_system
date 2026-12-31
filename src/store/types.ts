export type CoordPoint = {
  id: string;
  code: string;
  x: number;
  y: number;
  z: number;
  method?: string;
  confrontante?: string;
};

export type PolygonRing = {
  id: string;
  name: string;
  vertexIds: string[];
  closed: boolean;
};

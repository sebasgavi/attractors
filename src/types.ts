export interface AttractorParams {
  a: number;
  b: number;
  c: number;
  d: number;
  pointsNumber: number;
  ratio: number;
  colorAlpha: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface MinMax {
  min: Point;
  max: Point;
}

export interface AttractorResult {
  points: Float32Array;
  minMax: MinMax;
}

export type AttractorEquation = (
  a: number,
  b: number,
  c: number,
  d: number,
  x: number,
  y: number
) => Point;

export enum EquationType {
  CLIFFORD = "clifford",
  DEJONG = "dejong",
}

export interface GridConfig {
  columns: number;
  rows: number;
  canvasWidth: number;
  canvasHeight: number;
}

export interface CanvasConfig {
  width: number;
  height: number;
  params: AttractorParams;
  equation: EquationType;
  renderMode: "continuous" | "snapshot";
}

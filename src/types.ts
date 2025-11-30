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

// Seed-based generation types
export interface Seed {
  id: string;
  label: string;
  value: string;
  type: "date" | "time" | "number" | "text";
}

export interface SeedCollection {
  seeds: Seed[];
}

export interface Combination {
  id: string;
  timestamp: number;
  strategy: "hash";
  seedsUsed: string[]; // IDs of seeds used
  seedOrder: number[]; // Order in which seeds were used
  seedValues: string[]; // Actual values for display
  equation?: EquationType; // Equation type used (optional for backwards compatibility)
  params: {
    a: number;
    b: number;
    c: number;
    d: number;
  };
  metadata: {
    label?: string;
    favorite: boolean;
    notes?: string;
  };
}

export interface GenerationConfig {
  gridSize: number; // Number of combinations to generate
  seedPercentage: number; // Percentage of available seeds to use (1-100)
}

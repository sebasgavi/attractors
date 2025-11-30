import type {
  AttractorEquation,
  AttractorParams,
  AttractorResult,
  MinMax,
} from "../types";

export function getAttractorPoints(
  equation: AttractorEquation,
  params: AttractorParams
): AttractorResult {
  let x = 0;
  let y = 0;

  const { a, b, c, d, pointsNumber, ratio } = params;
  const points = new Float32Array(pointsNumber * 2);

  let minMax: MinMax = {
    min: { x: Infinity, y: Infinity },
    max: { x: -Infinity, y: -Infinity },
  };

  for (let i = 0; i < pointsNumber; i++) {
    const next = equation(a, b, c, d, x, y);
    x = next.x;
    y = next.y;

    const xMod = x * (1 + ratio);
    const yMod = y;

    minMax.min.x = Math.min(minMax.min.x, xMod);
    minMax.max.x = Math.max(minMax.max.x, xMod);
    minMax.min.y = Math.min(minMax.min.y, yMod);
    minMax.max.y = Math.max(minMax.max.y, yMod);

    points[i * 2] = xMod;
    points[i * 2 + 1] = yMod;
  }

  return { points, minMax };
}

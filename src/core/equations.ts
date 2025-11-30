import type { AttractorEquation, Point } from "../types";

export const clifford: AttractorEquation = (a, b, c, d, x, y): Point => ({
  x: Math.sin(a * y) + c * Math.cos(a * x),
  y: Math.sin(b * x) + d * Math.cos(b * y),
});

export const dejong: AttractorEquation = (a, b, c, d, x, y): Point => ({
  x: Math.sin(a * y) - Math.cos(b * x),
  y: Math.sin(c * x) - Math.cos(d * y),
});

export const getRandomParams = () => {
  const r = () => Math.random() * 4 - 2;
  return { a: r(), b: r(), c: r(), d: r() };
};

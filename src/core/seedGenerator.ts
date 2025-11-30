import type { Combination, GenerationConfig, Seed } from "../types";
import { EquationType } from "../types";

/**
 * Generate a deterministic hash from a string using Web Crypto API
 */
async function generateHash(input: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(input);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Convert a hash substring to a number in the range [-2, 2]
 */
function hashToRange(hashSubstring: string): number {
  const hexValue = parseInt(hashSubstring, 16);
  const max = parseInt("FFFFFFFF", 16);
  // Normalize to [0, 1] then scale to [-2, 2]
  const normalized = hexValue / max;
  return normalized * 4 - 2;
}

/**
 * Generate attractor parameters from a combination of seeds using hash
 */
export async function generateParamsFromSeeds(
  seeds: Seed[]
): Promise<{ a: number; b: number; c: number; d: number }> {
  // Create a deterministic string from the seeds
  const seedString = seeds.map((s) => `${s.id}:${s.value}`).join("|");

  // Generate hash
  const hash = await generateHash(seedString);

  // Split hash into 4 parts for a, b, c, d
  return {
    a: hashToRange(hash.substring(0, 8)),
    b: hashToRange(hash.substring(8, 16)),
    c: hashToRange(hash.substring(16, 24)),
    d: hashToRange(hash.substring(24, 32)),
  };
}

/**
 * Shuffle an array (Fisher-Yates algorithm)
 */
function shuffle<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Generate multiple combinations by randomizing seed selection and order
 */
export async function generateCombinations(
  allSeeds: Seed[],
  config: GenerationConfig,
  equationType: EquationType = EquationType.CLIFFORD
): Promise<Combination[]> {
  const combinations: Combination[] = [];

  for (let i = 0; i < config.gridSize; i++) {
    // Calculate how many seeds to use based on percentage
    const seedCount = Math.max(
      1,
      Math.floor((allSeeds.length * config.seedPercentage) / 100)
    );

    // Randomly select and shuffle seeds
    const shuffledSeeds = shuffle(allSeeds);
    const selectedSeeds = shuffledSeeds.slice(
      0,
      Math.min(seedCount, allSeeds.length)
    );

    // Shuffle again for final order
    const orderedSeeds = shuffle(selectedSeeds);

    // Generate parameters from these seeds
    const params = await generateParamsFromSeeds(orderedSeeds);

    // Create combination object
    const combination: Combination = {
      id: `comb-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      strategy: "hash",
      seedsUsed: orderedSeeds.map((s) => s.id),
      seedOrder: orderedSeeds.map((s) =>
        allSeeds.findIndex((seed) => seed.id === s.id)
      ),
      seedValues: orderedSeeds.map((s) => `${s.label}: ${s.value}`),
      equation: equationType,
      params,
      metadata: {
        favorite: false,
      },
    };

    combinations.push(combination);
  }

  return combinations;
}

/**
 * Recreate a combination deterministically from saved metadata
 */
export async function recreateCombination(
  allSeeds: Seed[],
  combination: Combination
): Promise<{ a: number; b: number; c: number; d: number }> {
  // Reconstruct the exact seeds in the exact order
  const seeds = combination.seedOrder
    .map((idx) => allSeeds[idx])
    .filter(Boolean);

  if (seeds.length !== combination.seedsUsed.length) {
    throw new Error("Cannot recreate combination: seeds have changed");
  }

  return generateParamsFromSeeds(seeds);
}

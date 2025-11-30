import type { Combination, Seed } from "../types";
import { recreateCombination } from "./seedGenerator";

const FAVORITES_KEY = "attractor-favorites";

export class FavoritesManager {
  private favorites: Combination[] = [];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage(): void {
    const stored = localStorage.getItem(FAVORITES_KEY);
    if (stored) {
      try {
        this.favorites = JSON.parse(stored);
      } catch (e) {
        console.error("Failed to load favorites:", e);
        this.favorites = [];
      }
    }
  }

  private saveToStorage(): void {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(this.favorites));
  }

  public addFavorite(combination: Combination): void {
    // Check if already exists
    const exists = this.favorites.some((f) => f.id === combination.id);
    if (!exists) {
      combination.metadata.favorite = true;
      this.favorites.push(combination);
      this.saveToStorage();
    }
  }

  public removeFavorite(id: string): void {
    this.favorites = this.favorites.filter((f) => f.id !== id);
    this.saveToStorage();
  }

  public toggleFavorite(combination: Combination): void {
    if (combination.metadata.favorite) {
      this.addFavorite(combination);
    } else {
      this.removeFavorite(combination.id);
    }
  }

  public getFavorites(): Combination[] {
    return [...this.favorites];
  }

  public isFavorite(id: string): boolean {
    return this.favorites.some((f) => f.id === id);
  }

  public clear(): void {
    this.favorites = [];
    this.saveToStorage();
  }

  public async recreateFavorite(
    combination: Combination,
    allSeeds: Seed[]
  ): Promise<{ a: number; b: number; c: number; d: number }> {
    return recreateCombination(allSeeds, combination);
  }

  public exportFavorites(): string {
    return JSON.stringify(this.favorites, null, 2);
  }

  public importFavorites(jsonString: string): boolean {
    try {
      const imported = JSON.parse(jsonString) as Combination[];
      this.favorites = imported;
      this.saveToStorage();
      return true;
    } catch (e) {
      console.error("Failed to import favorites:", e);
      return false;
    }
  }
}

import { getRandomParams } from "./core/equations";
import { FavoritesManager } from "./core/favoritesManager";
import { generateCombinations } from "./core/seedGenerator";
import { GridManager } from "./GridManager";
import "./style.css";
import type {
  AttractorParams,
  GenerationConfig,
  Seed,
  SeedCollection,
} from "./types";
import { EquationType } from "./types";

class App {
  private gridManager: GridManager;
  private renderMode: "continuous" | "snapshot" = "snapshot";
  private seeds: Seed[] = [];
  private favoritesManager: FavoritesManager;
  private currentGridSize: number = 6;

  constructor() {
    const gridContainer = document.getElementById("grid-container")!;
    this.gridManager = new GridManager(gridContainer, 3, 350, 350);
    this.favoritesManager = new FavoritesManager();

    this.setupControls();
    this.loadDefaultSeeds();

    // Listen for favorite toggles
    gridContainer.addEventListener("favoriteToggled", ((e: CustomEvent) => {
      this.favoritesManager.toggleFavorite(e.detail.combination);
    }) as EventListener);
  }

  private async loadDefaultSeeds(): Promise<void> {
    try {
      const response = await fetch("/seeds.json");
      const data: SeedCollection = await response.json();
      this.seeds = data.seeds;
      console.log(`Loaded ${this.seeds.length} seeds`);
    } catch (e) {
      console.error("Failed to load seeds:", e);
      this.seeds = [];
    }
  }

  private setupControls(): void {
    // Generate seed-based combinations
    const generateBtn = document.getElementById(
      "generate-seeds"
    ) as HTMLButtonElement;
    generateBtn?.addEventListener("click", () => {
      this.generateSeedCombinations();
    });

    // Grid size input
    const gridSizeInput = document.getElementById(
      "grid-size"
    ) as HTMLInputElement;
    gridSizeInput?.addEventListener("change", (e) => {
      this.currentGridSize = parseInt((e.target as HTMLInputElement).value);
    });

    // Seed percentage slider
    const seedPercentageInput = document.getElementById(
      "seed-percentage"
    ) as HTMLInputElement;
    const seedPercentageValue = document.getElementById(
      "seed-percentage-value"
    ) as HTMLSpanElement;
    seedPercentageInput?.addEventListener("input", (e) => {
      const value = (e.target as HTMLInputElement).value;
      if (seedPercentageValue) {
        seedPercentageValue.textContent = `${value}%`;
      }
    });

    // Load favorites
    const loadFavoritesBtn = document.getElementById(
      "load-favorites"
    ) as HTMLButtonElement;
    loadFavoritesBtn?.addEventListener("click", () => {
      this.loadFavorites();
    });

    // Export favorites
    const exportFavoritesBtn = document.getElementById(
      "export-favorites"
    ) as HTMLButtonElement;
    exportFavoritesBtn?.addEventListener("click", () => {
      this.exportFavorites();
    });

    // Add single canvas (legacy)
    const addBtn = document.getElementById("add-canvas") as HTMLButtonElement;
    addBtn?.addEventListener("click", () => {
      this.addRandomCanvas();
    });

    // Add preset grid (legacy)
    const addPresetBtn = document.getElementById(
      "add-preset-grid"
    ) as HTMLButtonElement;
    addPresetBtn?.addEventListener("click", () => {
      this.addPresetGrid();
    });

    // Clear all
    const clearBtn = document.getElementById("clear-all") as HTMLButtonElement;
    clearBtn?.addEventListener("click", () => {
      this.gridManager.clear();
    });

    // Toggle render mode
    const renderModeToggle = document.getElementById(
      "render-mode"
    ) as HTMLSelectElement;
    renderModeToggle?.addEventListener("change", (e) => {
      this.renderMode = (e.target as HTMLSelectElement).value as
        | "continuous"
        | "snapshot";
      this.gridManager.setRenderMode(this.renderMode);
    });

    // Custom parameters form
    const customForm = document.getElementById(
      "custom-form"
    ) as HTMLFormElement;
    customForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      this.addCustomCanvas();
    });
  }

  private async generateSeedCombinations(): Promise<void> {
    if (this.seeds.length === 0) {
      alert("No seeds loaded. Please check seeds.json file.");
      return;
    }

    this.gridManager.clear();

    // Get seed percentage from slider
    const seedPercentageInput = document.getElementById(
      "seed-percentage"
    ) as HTMLInputElement;
    const seedPercentage = parseInt(seedPercentageInput?.value || "50");

    const config: GenerationConfig = {
      gridSize: this.currentGridSize,
      seedPercentage,
    };

    // Get selected equation type
    const equationSelect = document.getElementById(
      "equation-type"
    ) as HTMLSelectElement;
    const selectedEquation = (equationSelect?.value ||
      "clifford") as EquationType;

    try {
      const combinations = await generateCombinations(
        this.seeds,
        config,
        selectedEquation
      );

      // Get common params from form
      const pointsNumber = parseInt(
        (document.getElementById("points-number") as HTMLInputElement)?.value ||
          "100000"
      );
      const ratio = parseFloat(
        (document.getElementById("ratio-value") as HTMLInputElement)?.value ||
          "0"
      );
      const colorAlpha = parseFloat(
        (document.getElementById("alpha-value") as HTMLInputElement)?.value ||
          "1"
      );

      for (const combination of combinations) {
        const params: AttractorParams = {
          ...combination.params,
          pointsNumber,
          ratio,
          colorAlpha,
        };

        // Use the equation type from the combination (defaults to clifford for backwards compatibility)
        const equationType = combination.equation || EquationType.CLIFFORD;

        await this.gridManager.addCanvas(
          params,
          equationType,
          this.renderMode,
          combination
        );
      }

      console.log(`Generated ${combinations.length} combinations`);
    } catch (e) {
      console.error("Failed to generate combinations:", e);
      alert("Failed to generate combinations. Check console for details.");
    }
  }

  private async loadFavorites(): Promise<void> {
    this.gridManager.clear();

    const favorites = this.favoritesManager.getFavorites();
    if (favorites.length === 0) {
      alert("No favorites saved yet!");
      return;
    }

    // Get common params from form
    const pointsNumber = parseInt(
      (document.getElementById("points-number") as HTMLInputElement)?.value ||
        "100000"
    );
    const ratio = parseFloat(
      (document.getElementById("ratio-value") as HTMLInputElement)?.value || "0"
    );
    const colorAlpha = parseFloat(
      (document.getElementById("alpha-value") as HTMLInputElement)?.value || "1"
    );

    for (const combination of favorites) {
      const params: AttractorParams = {
        ...combination.params,
        pointsNumber,
        ratio,
        colorAlpha,
      };

      // Use the equation type from the combination (defaults to clifford for backwards compatibility)
      const equationType = combination.equation || EquationType.CLIFFORD;

      await this.gridManager.addCanvas(
        params,
        equationType,
        this.renderMode,
        combination
      );
    }

    console.log(`Loaded ${favorites.length} favorites`);
  }

  private exportFavorites(): void {
    const json = this.favoritesManager.exportFavorites();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `attractor-favorites-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  private async addRandomCanvas(): Promise<void> {
    const params = this.createRandomParams();
    await this.gridManager.addCanvas(
      params,
      EquationType.CLIFFORD,
      this.renderMode
    );
  }

  private async addCustomCanvas(): Promise<void> {
    const form = document.getElementById("custom-form") as HTMLFormElement;
    const formData = new FormData(form);

    const params: AttractorParams = {
      a: parseFloat(formData.get("a") as string),
      b: parseFloat(formData.get("b") as string),
      c: parseFloat(formData.get("c") as string),
      d: parseFloat(formData.get("d") as string),
      pointsNumber: parseInt(formData.get("pointsNumber") as string),
      ratio: parseFloat(formData.get("ratio") as string),
      colorAlpha: parseFloat(formData.get("colorAlpha") as string),
    };

    await this.gridManager.addCanvas(
      params,
      EquationType.CLIFFORD,
      this.renderMode
    );
  }

  private createRandomParams(): AttractorParams {
    const random = getRandomParams();
    return {
      ...random,
      pointsNumber: 65000 + Math.floor(Math.random() * 135000),
      ratio: Math.random() * 2 - 1,
      colorAlpha: 0.5 + Math.random() * 0.5,
    };
  }

  private async addPresetGrid(): Promise<void> {
    // Clear existing
    this.gridManager.clear();

    // Add a grid of 6 variations with different parameters
    const presets: Partial<AttractorParams>[] = [
      { a: -1.4, b: 1.6, c: 1.0, d: 0.7, ratio: 0, colorAlpha: 1 },
      { a: -1.7, b: 1.8, c: -1.9, d: -0.4, ratio: 0.2, colorAlpha: 0.8 },
      { a: 1.5, b: -1.5, c: 1.5, d: -1.5, ratio: -0.3, colorAlpha: 0.9 },
      { a: -2.0, b: -2.0, c: -1.2, d: 2.0, ratio: 0.1, colorAlpha: 0.7 },
      { a: 1.1, b: -1.32, c: 1.03, d: 1.54, ratio: 0, colorAlpha: 1 },
      {
        a: -1.026,
        b: -1.252,
        c: -1.962,
        d: 1.026,
        ratio: 0.5,
        colorAlpha: 0.85,
      },
    ];

    for (const preset of presets) {
      const params: AttractorParams = {
        a: preset.a ?? 0,
        b: preset.b ?? 0,
        c: preset.c ?? 0,
        d: preset.d ?? 0,
        pointsNumber: 100000,
        ratio: preset.ratio ?? 0,
        colorAlpha: preset.colorAlpha ?? 1,
      };
      await this.gridManager.addCanvas(
        params,
        EquationType.CLIFFORD,
        this.renderMode
      );
    }
  }
}

// Initialize app when DOM is ready
new App();

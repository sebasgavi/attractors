import { getRandomParams } from "./core/equations";
import { GridManager } from "./GridManager";
import "./style.css";
import type { AttractorParams } from "./types";
import { EquationType } from "./types";

class App {
  private gridManager: GridManager;
  private renderMode: "continuous" | "snapshot" = "snapshot";

  constructor() {
    const gridContainer = document.getElementById("grid-container")!;
    this.gridManager = new GridManager(gridContainer, 3, 350, 350);

    this.setupControls();
    this.loadPresets();
  }

  private setupControls(): void {
    // Add single canvas
    const addBtn = document.getElementById("add-canvas") as HTMLButtonElement;
    addBtn.addEventListener("click", () => {
      this.addRandomCanvas();
    });

    // Add preset grid
    const addPresetBtn = document.getElementById(
      "add-preset-grid"
    ) as HTMLButtonElement;
    addPresetBtn.addEventListener("click", () => {
      this.addPresetGrid();
    });

    // Clear all
    const clearBtn = document.getElementById("clear-all") as HTMLButtonElement;
    clearBtn.addEventListener("click", () => {
      this.gridManager.clear();
    });

    // Toggle render mode
    const renderModeToggle = document.getElementById(
      "render-mode"
    ) as HTMLSelectElement;
    renderModeToggle.addEventListener("change", (e) => {
      this.renderMode = (e.target as HTMLSelectElement).value as
        | "continuous"
        | "snapshot";
      this.gridManager.setRenderMode(this.renderMode);
    });

    // Custom parameters form
    const customForm = document.getElementById(
      "custom-form"
    ) as HTMLFormElement;
    customForm.addEventListener("submit", (e) => {
      e.preventDefault();
      this.addCustomCanvas();
    });
  }

  private addRandomCanvas(): void {
    const params = this.createRandomParams();
    this.gridManager.addCanvas(params, EquationType.CLIFFORD, this.renderMode);
  }

  private addCustomCanvas(): void {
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

    this.gridManager.addCanvas(params, EquationType.CLIFFORD, this.renderMode);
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

  private addPresetGrid(): void {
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

    presets.forEach((preset) => {
      const params: AttractorParams = {
        a: preset.a ?? 0,
        b: preset.b ?? 0,
        c: preset.c ?? 0,
        d: preset.d ?? 0,
        pointsNumber: 100000,
        ratio: preset.ratio ?? 0,
        colorAlpha: preset.colorAlpha ?? 1,
      };
      this.gridManager.addCanvas(
        params,
        EquationType.CLIFFORD,
        this.renderMode
      );
    });
  }

  private loadPresets(): void {
    // Load saved presets from localStorage if any
    const saved = localStorage.getItem("attractor-grid-presets");
    if (saved) {
      try {
        const presets = JSON.parse(saved) as AttractorParams[];
        presets.forEach((params) => {
          this.gridManager.addCanvas(
            params,
            EquationType.CLIFFORD,
            this.renderMode
          );
        });
      } catch (e) {
        console.error("Failed to load presets:", e);
      }
    }
  }
}

// Initialize app when DOM is ready
new App();

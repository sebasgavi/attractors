import { getSharedRenderer } from "./SharedRenderer";
import type { AttractorParams, Combination } from "./types";
import { EquationType } from "./types";

export interface GridItem {
  id: string;
  container: HTMLElement;
  params: AttractorParams;
  combination?: Combination;
  imageData?: string;
}

export class GridManager {
  private gridContainer: HTMLElement;
  private items: Map<string, GridItem> = new Map();
  private columns: number;
  private canvasWidth: number;
  private canvasHeight: number;

  constructor(
    gridContainer: HTMLElement,
    columns: number = 3,
    canvasWidth: number = 400,
    canvasHeight: number = 400
  ) {
    this.gridContainer = gridContainer;
    this.columns = columns;
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;

    this.setupGrid();
  }

  private setupGrid(): void {
    this.gridContainer.style.display = "grid";
    this.gridContainer.style.gridTemplateColumns = `repeat(${this.columns}, 1fr)`;
    this.gridContainer.style.gap = "20px";
    this.gridContainer.style.padding = "20px";
  }

  public async addCanvas(
    params: AttractorParams,
    equation: EquationType,
    _renderMode: "continuous" | "snapshot" = "snapshot",
    combination?: Combination
  ): Promise<string> {
    const id = `canvas-${Date.now()}-${Math.random()
      .toString(36)
      .substr(2, 9)}`;

    // Create container for this canvas
    const container = document.createElement("div");
    container.className = "attractor-item";
    container.dataset.id = id;

    // Create canvas wrapper
    const canvasWrapper = document.createElement("div");
    canvasWrapper.className = "canvas-wrapper";

    // Generate snapshot using shared renderer
    const renderer = getSharedRenderer(this.canvasWidth, this.canvasHeight);
    const dataUrl = await renderer.renderSnapshot(params, equation);

    // Create image element instead of canvas
    const img = document.createElement("img");
    img.src = dataUrl;
    img.className = "attractor-image";
    canvasWrapper.appendChild(img);

    // Create info panel
    const infoPanel = document.createElement("div");
    infoPanel.className = "info-panel";

    // Build info HTML with seed information if available
    let infoHTML = `
      <div class="params-section">
        <div class="param">a: ${params.a.toFixed(4)}</div>
        <div class="param">b: ${params.b.toFixed(4)}</div>
        <div class="param">c: ${params.c.toFixed(4)}</div>
        <div class="param">d: ${params.d.toFixed(4)}</div>
      </div>
    `;

    if (combination) {
      const equationName =
        combination.equation === EquationType.DEJONG ? "De Jong" : "Clifford";
      infoHTML += `
        <div class="equation-section">
          <strong>Equation:</strong> ${equationName}
        </div>
        <div class="seeds-section">
          <div class="seeds-title">Seeds:</div>
          ${combination.seedValues
            .map((sv) => `<div class="seed-value">${sv}</div>`)
            .join("")}
        </div>
      `;
    }

    infoHTML += `
      <div class="buttons-section">
        <button class="remove-btn" data-id="${id}">Remove</button>
        <button class="snapshot-btn" data-id="${id}">Save PNG</button>
        ${
          combination
            ? `<button class="favorite-btn" data-id="${id}">${
                combination.metadata.favorite ? "★" : "☆"
              } Favorite</button>`
            : ""
        }
      </div>
    `;

    infoPanel.innerHTML = infoHTML;

    container.appendChild(canvasWrapper);
    container.appendChild(infoPanel);
    this.gridContainer.appendChild(container);

    // Store item with image data
    this.items.set(id, {
      id,
      container,
      params,
      combination,
      imageData: dataUrl,
    });

    // Add event listeners
    const removeBtn = infoPanel.querySelector(
      ".remove-btn"
    ) as HTMLButtonElement;
    removeBtn.addEventListener("click", () => this.removeCanvas(id));

    const snapshotBtn = infoPanel.querySelector(
      ".snapshot-btn"
    ) as HTMLButtonElement;
    snapshotBtn.addEventListener("click", () => this.downloadSnapshot(id));

    if (combination) {
      const favoriteBtn = infoPanel.querySelector(
        ".favorite-btn"
      ) as HTMLButtonElement;
      if (favoriteBtn) {
        favoriteBtn.addEventListener("click", () => this.toggleFavorite(id));
      }
    }

    return id;
  }

  public removeCanvas(id: string): void {
    const item = this.items.get(id);
    if (!item) return;

    this.gridContainer.removeChild(item.container);
    this.items.delete(id);
  }

  public async updateCanvasParams(
    id: string,
    params: Partial<AttractorParams>
  ): Promise<void> {
    const item = this.items.get(id);
    if (!item) return;

    item.params = { ...item.params, ...params };

    // Regenerate snapshot with new params
    const renderer = getSharedRenderer(this.canvasWidth, this.canvasHeight);
    const dataUrl = await renderer.renderSnapshot(
      item.params,
      EquationType.CLIFFORD
    );
    item.imageData = dataUrl;

    // Update image
    const img = item.container.querySelector(
      ".attractor-image"
    ) as HTMLImageElement;
    if (img) {
      img.src = dataUrl;
    }
  }

  public setRenderMode(_mode: "continuous" | "snapshot", _id?: string): void {
    // No-op: all items are already static images (snapshots)
    // Kept for API compatibility
  }

  public downloadSnapshot(id: string): void {
    const item = this.items.get(id);
    if (!item || !item.imageData) return;

    const link = document.createElement("a");
    link.download = `attractor-${id}.png`;
    link.href = item.imageData;
    link.click();
  }

  public toggleFavorite(id: string): void {
    const item = this.items.get(id);
    if (!item || !item.combination) return;

    // Toggle favorite status
    item.combination.metadata.favorite = !item.combination.metadata.favorite;

    // Update button text
    const favoriteBtn = item.container.querySelector(
      ".favorite-btn"
    ) as HTMLButtonElement;
    if (favoriteBtn) {
      favoriteBtn.textContent = `${
        item.combination.metadata.favorite ? "★" : "☆"
      } Favorite`;
    }

    // Dispatch event for parent to handle saving
    const event = new CustomEvent("favoriteToggled", {
      detail: { id, combination: item.combination },
    });
    this.gridContainer.dispatchEvent(event);
  }

  public getCombinations(): Combination[] {
    const combinations: Combination[] = [];
    this.items.forEach((item) => {
      if (item.combination) {
        combinations.push(item.combination);
      }
    });
    return combinations;
  }

  public clear(): void {
    this.items.forEach((item) => {
      this.gridContainer.removeChild(item.container);
    });
    this.items.clear();
  }

  public getItemCount(): number {
    return this.items.size;
  }

  public resize(canvasWidth: number, canvasHeight: number): void {
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;
    // Note: existing images won't be regenerated automatically
    // Call updateCanvasParams to regenerate if needed
  }
}

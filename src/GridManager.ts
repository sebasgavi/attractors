import { AttractorCanvas } from "./AttractorCanvas";
import type { AttractorParams, EquationType } from "./types";

export interface GridItem {
  id: string;
  canvas: AttractorCanvas;
  container: HTMLElement;
  params: AttractorParams;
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

  public addCanvas(
    params: AttractorParams,
    equation: EquationType,
    renderMode: "continuous" | "snapshot" = "snapshot"
  ): string {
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

    // Create info panel
    const infoPanel = document.createElement("div");
    infoPanel.className = "info-panel";
    infoPanel.innerHTML = `
      <div class="param">a: ${params.a.toFixed(4)}</div>
      <div class="param">b: ${params.b.toFixed(4)}</div>
      <div class="param">c: ${params.c.toFixed(4)}</div>
      <div class="param">d: ${params.d.toFixed(4)}</div>
      <div class="param">points: ${params.pointsNumber.toLocaleString()}</div>
      <div class="param">ratio: ${params.ratio.toFixed(2)}</div>
      <div class="param">alpha: ${params.colorAlpha.toFixed(2)}</div>
      <button class="remove-btn" data-id="${id}">Remove</button>
      <button class="snapshot-btn" data-id="${id}">Save PNG</button>
    `;

    container.appendChild(canvasWrapper);
    container.appendChild(infoPanel);
    this.gridContainer.appendChild(container);

    // Create AttractorCanvas
    const canvas = new AttractorCanvas(
      canvasWrapper,
      this.canvasWidth,
      this.canvasHeight,
      params,
      equation,
      renderMode
    );

    this.items.set(id, { id, canvas, container, params });

    // Add event listeners
    const removeBtn = infoPanel.querySelector(
      ".remove-btn"
    ) as HTMLButtonElement;
    removeBtn.addEventListener("click", () => this.removeCanvas(id));

    const snapshotBtn = infoPanel.querySelector(
      ".snapshot-btn"
    ) as HTMLButtonElement;
    snapshotBtn.addEventListener("click", () => this.downloadSnapshot(id));

    return id;
  }

  public removeCanvas(id: string): void {
    const item = this.items.get(id);
    if (!item) return;

    item.canvas.destroy();
    this.gridContainer.removeChild(item.container);
    this.items.delete(id);
  }

  public updateCanvasParams(
    id: string,
    params: Partial<AttractorParams>
  ): void {
    const item = this.items.get(id);
    if (!item) return;

    item.canvas.updateParams(params);
    item.params = { ...item.params, ...params };
  }

  public setRenderMode(mode: "continuous" | "snapshot", id?: string): void {
    if (id) {
      const item = this.items.get(id);
      if (item) {
        item.canvas.setRenderMode(mode);
      }
    } else {
      // Apply to all canvases
      this.items.forEach((item) => {
        item.canvas.setRenderMode(mode);
      });
    }
  }

  public downloadSnapshot(id: string): void {
    const item = this.items.get(id);
    if (!item) return;

    const dataUrl = item.canvas.getSnapshot();
    const link = document.createElement("a");
    link.download = `attractor-${id}.png`;
    link.href = dataUrl;
    link.click();
  }

  public clear(): void {
    this.items.forEach((item) => {
      item.canvas.destroy();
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

    this.items.forEach((item) => {
      item.canvas.resize(canvasWidth, canvasHeight);
    });
  }
}

// This file kept for reference but no longer used in main grid
// The project now uses SharedRenderer for single WebGL context
import * as PIXI from "pixi.js";
import { getAttractorPoints } from "./core/attractor";
import { clifford, dejong } from "./core/equations";
import type { AttractorParams, MinMax } from "./types";
import { EquationType } from "./types";

export class AttractorCanvas {
  private app: PIXI.Application;
  private mesh: PIXI.Mesh;
  private geometry: PIXI.Geometry;
  private shader: PIXI.Shader;
  private params: AttractorParams;
  private equation: EquationType;
  private renderMode: "continuous" | "snapshot";
  private animationFrameId: number | null = null;
  private container: HTMLElement;

  constructor(
    container: HTMLElement,
    width: number,
    height: number,
    params: AttractorParams,
    equation: EquationType = EquationType.CLIFFORD,
    renderMode: "continuous" | "snapshot" = "snapshot"
  ) {
    this.container = container;
    this.params = params;
    this.equation = equation;
    this.renderMode = renderMode;

    // Create PIXI application
    this.app = new PIXI.Application({
      width,
      height,
      backgroundColor: 0xffffff,
      antialias: true,
    });

    container.appendChild(this.app.view as HTMLCanvasElement);

    // Create geometry
    this.geometry = new PIXI.Geometry().addAttribute("aVertexPosition", [], 2);

    // Create shaders
    const vertexSrc = `
      precision mediump float;
      attribute vec2 aVertexPosition;
      uniform mat3 translationMatrix;
      uniform mat3 projectionMatrix;
      void main() {
        gl_PointSize = 1.0;
        gl_Position = vec4((projectionMatrix * translationMatrix * vec3(aVertexPosition, 1.0)).xy, 0.0, 1.0);
      }
    `;

    const fragmentSrc = `
      precision mediump float;
      uniform float colorAlpha;
      void main() {
        gl_FragColor = vec4(vec3(0.0), colorAlpha);
      }
    `;

    this.shader = PIXI.Shader.from(vertexSrc, fragmentSrc);
    this.mesh = new PIXI.Mesh(this.geometry, this.shader as any);
    this.mesh.drawMode = PIXI.DRAW_MODES.POINTS;

    this.app.stage.addChild(this.mesh);

    // Initial render
    this.render();

    // Start continuous rendering if needed
    if (this.renderMode === "continuous") {
      this.startContinuousRendering();
    }
  }

  public render(): void {
    const equationFn =
      this.equation === EquationType.CLIFFORD ? clifford : dejong;
    const { points, minMax } = getAttractorPoints(equationFn, this.params);

    this.updateShader(points, this.params.colorAlpha);
    this.positionMesh(minMax);
  }

  private updateShader(points: Float32Array, colorAlpha: number): void {
    const buffer = this.geometry.getBuffer("aVertexPosition");
    buffer.update(points as any);
    this.shader.uniforms.colorAlpha = colorAlpha;
  }

  private positionMesh(minMax: MinMax): void {
    const padding = 10;
    const canvasSize = {
      x: this.app.view.width - padding * 2,
      y: this.app.view.height - padding * 2,
    };

    const shapeSize = {
      x: minMax.max.x - minMax.min.x,
      y: minMax.max.y - minMax.min.y,
    };

    const scaleMult = {
      x: canvasSize.x / shapeSize.x,
      y: canvasSize.y / shapeSize.y,
    };

    const canvasRatio = canvasSize.x / canvasSize.y;
    const shapeRatio = shapeSize.x / shapeSize.y;
    const isWide = shapeRatio > canvasRatio;
    const scale = isWide ? scaleMult.x : scaleMult.y;

    this.mesh.scale.set(scale);
    this.mesh.position.x = minMax.min.x * scale * -1;
    this.mesh.position.y = minMax.min.y * scale * -1;

    const axis = isWide ? "x" : "y";
    const otherAxis = isWide ? "y" : "x";

    this.mesh.position[axis] += padding;
    this.mesh.position[otherAxis] +=
      (canvasSize[otherAxis] - shapeSize[otherAxis] * scale) / 2 + padding;
  }

  public updateParams(params: Partial<AttractorParams>): void {
    this.params = { ...this.params, ...params };
    this.render();
  }

  public setEquation(equation: EquationType): void {
    this.equation = equation;
    this.render();
  }

  public setRenderMode(mode: "continuous" | "snapshot"): void {
    this.renderMode = mode;
    if (mode === "continuous") {
      this.startContinuousRendering();
    } else {
      this.stopContinuousRendering();
    }
  }

  private startContinuousRendering(): void {
    if (this.animationFrameId !== null) return;

    const animate = () => {
      this.render();
      this.animationFrameId = requestAnimationFrame(animate);
    };

    this.animationFrameId = requestAnimationFrame(animate);
  }

  private stopContinuousRendering(): void {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  public getSnapshot(): string {
    return (this.app.view as HTMLCanvasElement).toDataURL("image/png");
  }

  public resize(width: number, height: number): void {
    this.app.renderer.resize(width, height);
    this.render();
  }

  public destroy(): void {
    this.stopContinuousRendering();
    this.app.destroy(true, {
      children: true,
      texture: true,
      baseTexture: true,
    });
    if (this.container.contains(this.app.view as HTMLCanvasElement)) {
      this.container.removeChild(this.app.view as HTMLCanvasElement);
    }
  }
}

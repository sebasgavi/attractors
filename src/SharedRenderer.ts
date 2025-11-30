import * as PIXI from 'pixi.js';
import type { AttractorParams, MinMax } from './types';
import { EquationType } from './types';
import { clifford, dejong } from './core/equations';
import { getAttractorPoints } from './core/attractor';

export class SharedRenderer {
  private app: PIXI.Application;
  private mesh: PIXI.Mesh;
  private geometry: PIXI.Geometry;
  private shader: PIXI.Shader;
  private renderWidth: number;
  private renderHeight: number;

  constructor(width: number = 400, height: number = 400) {
    this.renderWidth = width;
    this.renderHeight = height;

    this.app = new PIXI.Application({
      width,
      height,
      backgroundColor: 0xffffff,
      antialias: true,
      preserveDrawingBuffer: true,
    });

    (this.app.view as HTMLCanvasElement).style.display = 'none';
    document.body.appendChild(this.app.view as HTMLCanvasElement);

    this.geometry = new PIXI.Geometry().addAttribute('aVertexPosition', [], 2);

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
  }

  public async renderSnapshot(
    params: AttractorParams,
    equation: EquationType = EquationType.CLIFFORD
  ): Promise<string> {
    const equationFn = equation === EquationType.CLIFFORD ? clifford : dejong;
    const { points, minMax } = getAttractorPoints(equationFn, params);

    const buffer = this.geometry.getBuffer('aVertexPosition');
    buffer.update(points as any);
    this.shader.uniforms.colorAlpha = params.colorAlpha;

    this.positionMesh(minMax);
    this.app.renderer.render(this.app.stage);

    return (this.app.view as HTMLCanvasElement).toDataURL('image/png');
  }

  private positionMesh(minMax: MinMax): void {
    const padding = 10;
    const canvasSize = {
      x: this.renderWidth - padding * 2,
      y: this.renderHeight - padding * 2,
    };

    const shapeSize = {
      x: minMax.max.x - minMax.min.x,
      y: minMax.max.y - minMax.min.y,
    };

    const scaleMult = {
      x: canvasSize.x / shapeSize.x,
      y: canvasSize.y / shapeSize.y,
    };

    const isWide = (shapeSize.x / shapeSize.y) > (canvasSize.x / canvasSize.y);
    const scale = isWide ? scaleMult.x : scaleMult.y;

    this.mesh.scale.set(scale);
    this.mesh.position.x = minMax.min.x * scale * -1;
    this.mesh.position.y = minMax.min.y * scale * -1;

    const axis = isWide ? 'x' : 'y';
    const otherAxis = isWide ? 'y' : 'x';

    this.mesh.position[axis] += padding;
    this.mesh.position[otherAxis] +=
      (canvasSize[otherAxis] - shapeSize[otherAxis] * scale) / 2 + padding;
  }
}

let instance: SharedRenderer | null = null;

export function getSharedRenderer(width = 400, height = 400): SharedRenderer {
  if (!instance) {
    instance = new SharedRenderer(width, height);
  }
  return instance;
}

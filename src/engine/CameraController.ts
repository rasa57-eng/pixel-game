import type { CameraConfig, WorldDimensions } from './types';

/**
 * CameraController memisahkan world coordinates dari screen coordinates,
 * mengelola zoom min/max, world bounds, dan titik fokus responsif.
 */
export class CameraController {
  public x: number;
  public y: number;
  public zoom: number;
  public readonly minZoom: number;
  public readonly maxZoom: number;
  public readonly mode: CameraConfig['mode'];
  public viewportWidth: number;
  public viewportHeight: number;

  private readonly world: WorldDimensions;

  constructor(config: CameraConfig, world: WorldDimensions, viewportWidth: number, viewportHeight: number) {
    this.world = world;
    this.mode = config.mode;
    this.minZoom = config.minZoom;
    this.maxZoom = config.maxZoom;
    this.viewportWidth = viewportWidth;
    this.viewportHeight = viewportHeight;
    this.zoom = this.clampZoom(config.zoom);
    this.x = config.initialX;
    this.y = config.initialY;
    this.clampPosition();
  }

  public setViewport(width: number, height: number): void {
    this.viewportWidth = Math.max(1, width);
    this.viewportHeight = Math.max(1, height);
    this.clampPosition();
  }

  public setZoom(nextZoom: number): void {
    this.zoom = this.clampZoom(nextZoom);
    this.clampPosition();
  }

  public pan(deltaX: number, deltaY: number): void {
    if (this.mode === 'horizontal' || this.mode === 'free') {
      this.x += deltaX / this.zoom;
    }
    if (this.mode === 'vertical' || this.mode === 'free') {
      this.y += deltaY / this.zoom;
    }
    this.clampPosition();
  }

  public setScrollProgress(progressY: number): void {
    const p = Math.max(0, Math.min(1, progressY));
    const maxY = Math.max(0, this.world.height - this.getVisibleWorldHeight());
    this.y = maxY * p;
    this.clampPosition();
  }

  public getScrollProgress(): number {
    const maxY = Math.max(1, this.world.height - this.getVisibleWorldHeight());
    return Math.max(0, Math.min(1, this.y / maxY));
  }

  public getVisibleWorldWidth(): number {
    return this.viewportWidth / this.zoom;
  }

  public getVisibleWorldHeight(): number {
    return this.viewportHeight / this.zoom;
  }

  public worldToScreen(worldX: number, worldY: number, parallaxX = 1, parallaxY = 1): { x: number; y: number } {
    const shiftedX = worldX - this.x * parallaxX;
    const shiftedY = worldY - this.y * parallaxY;
    return {
      x: shiftedX * this.zoom,
      y: shiftedY * this.zoom,
    };
  }

  public screenToWorld(screenX: number, screenY: number): { x: number; y: number } {
    return {
      x: screenX / this.zoom + this.x,
      y: screenY / this.zoom + this.y,
    };
  }

  private clampZoom(z: number): number {
    return Math.max(this.minZoom, Math.min(this.maxZoom, z));
  }

  private clampPosition(): void {
    const maxX = Math.max(0, this.world.width - this.getVisibleWorldWidth());
    const maxY = Math.max(0, this.world.height - this.getVisibleWorldHeight());
    this.x = Math.max(0, Math.min(maxX, this.x));
    this.y = Math.max(0, Math.min(maxY, this.y));
  }
}

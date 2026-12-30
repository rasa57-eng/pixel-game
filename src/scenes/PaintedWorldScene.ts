import Phaser from 'phaser';
import { AssetLoader } from '../engine/AssetLoader';
import { CameraController } from '../engine/CameraController';
import { LayerManager } from '../engine/LayerManager';
import { ParallaxController } from '../engine/ParallaxController';
import { getAssetStats } from '../engine/assetRegistry';
import type { EngineTelemetry, LayerVisibilityMap, SceneConfig } from '../engine/types';

export interface PaintedWorldSceneCallbacks {
  onTelemetry?: (telemetry: EngineTelemetry) => void;
  onReady?: (sceneId: string) => void;
}

/**
 * PaintedWorldScene menjalankan satu game loop Phaser 3 untuk menggambar
 * seluruh layer, parallax, dan batas kamera secara efisien.
 */
export class PaintedWorldScene extends Phaser.Scene {
  private readonly assetLoader = new AssetLoader();
  private readonly layerManager = new LayerManager();
  private readonly parallaxController = new ParallaxController();
  private cameraController!: CameraController;
  private sceneConfig!: SceneConfig;
  private callbacks: PaintedWorldSceneCallbacks = {};
  private telemetryTimer = 0;

  constructor() {
    super({ key: 'PaintedWorldScene' });
  }

  public configure(config: SceneConfig, callbacks: PaintedWorldSceneCallbacks = {}): void {
    this.sceneConfig = config;
    this.callbacks = callbacks;
  }

  public preload(): void {
    if (!this.sceneConfig) return;
    this.assetLoader.preloadSceneAssets(this, this.sceneConfig);
  }

  public create(): void {
    if (!this.sceneConfig) return;

    this.cameraController = new CameraController(
      this.sceneConfig.camera,
      this.sceneConfig.world,
      this.scale.width,
      this.scale.height
    );

    const sorted = [...this.sceneConfig.layers].sort((a, b) => a.depth - b.depth);
    this.layerManager.buildLayers(this, sorted);

    // Input drag/scroll kamera untuk inspeksi vertical slice
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (pointer.isDown) {
        this.cameraController.pan(
          -(pointer.x - pointer.prevPosition.x),
          -(pointer.y - pointer.prevPosition.y)
        );
      }
    });

    this.input.on(
      'wheel',
      (
        _p: Phaser.Input.Pointer,
        _objs: Phaser.GameObjects.GameObject[],
        _dx: number,
        dy: number
      ) => {
        this.cameraController.pan(0, dy * 0.75);
      }
    );

    this.callbacks.onReady?.(this.sceneConfig.id);
    this.emitTelemetry();
  }

  public update(_time: number, deltaMs: number): void {
    if (!this.cameraController) return;
    const deltaSec = Math.min(0.05, deltaMs / 1000);
    this.parallaxController.update(
      this.layerManager.getLayers(),
      this.cameraController,
      this.sceneConfig.world.width,
      deltaSec
    );

    this.telemetryTimer += deltaSec;
    if (this.telemetryTimer >= 0.18) {
      this.telemetryTimer = 0;
      this.emitTelemetry();
    }
  }

  public handleViewportResize(width: number, height: number): void {
    if (!this.cameraController) return;
    this.cameraController.setViewport(width, height);
    this.scale.resize(width, height);
  }

  public setZoom(zoom: number): void {
    this.cameraController?.setZoom(zoom);
    this.emitTelemetry();
  }

  public setScrollProgress(progress: number): void {
    this.cameraController?.setScrollProgress(progress);
    this.emitTelemetry();
  }

  public setLayerVisibility(map: LayerVisibilityMap): void {
    this.layerManager.setVisibilityMap(map);
  }

  public resetCamera(): void {
    if (!this.cameraController || !this.sceneConfig) return;
    this.cameraController.setZoom(this.sceneConfig.camera.zoom);
    this.cameraController.setScrollProgress(0);
    this.emitTelemetry();
  }

  private emitTelemetry(): void {
    if (!this.callbacks.onTelemetry || !this.cameraController) return;
    const stats = getAssetStats();
    this.callbacks.onTelemetry({
      sceneId: this.sceneConfig.id,
      fps: Math.round(this.game.loop.actualFps),
      viewportWidth: this.cameraController.viewportWidth,
      viewportHeight: this.cameraController.viewportHeight,
      cameraX: Math.round(this.cameraController.x),
      cameraY: Math.round(this.cameraController.y),
      zoom: Number(this.cameraController.zoom.toFixed(2)),
      layerCount: this.layerManager.getLayers().length,
      readyAssetCount: stats.ready,
      proceduralAssetCount: stats.procedural,
      scrollProgress: Number(this.cameraController.getScrollProgress().toFixed(3)),
    });
  }
}

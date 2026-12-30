import Phaser from 'phaser';
import { PaintedWorldScene, type PaintedWorldSceneCallbacks } from '../scenes/PaintedWorldScene';
import { ResizeManager } from './ResizeManager';
import { SceneManager } from './SceneManager';
import type { LayerVisibilityMap, SceneConfig } from './types';

/**
 * GameWorld adalah host tunggal Phaser.Game yang mencegah instance ganda
 * akibat rerender React dan menjamin cleanup penuh saat component unmount.
 */
export class GameWorld {
  private game: Phaser.Game | null = null;
  private sceneInstance: PaintedWorldScene | null = null;
  private readonly sceneManager = new SceneManager();
  private readonly resizeManager: ResizeManager;

  constructor(
    container: HTMLElement,
    initialScene: SceneConfig,
    callbacks: PaintedWorldSceneCallbacks = {}
  ) {
    const validated = this.sceneManager.register(initialScene);
    this.resizeManager = new ResizeManager(validated.config.world.designWidth);

    const vp = this.resizeManager.computeViewport(container.clientWidth, container.clientHeight);
    this.sceneInstance = new PaintedWorldScene();
    this.sceneInstance.configure(validated.config, callbacks);

    this.game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: container,
      width: vp.width,
      height: vp.height,
      backgroundColor: '#CBE0F2',
      antialias: true,
      scene: [this.sceneInstance],
      fps: { target: 60, forceSetTimeOut: false },
    });

    this.resizeManager.observe(container, (nextVp) => {
      this.sceneInstance?.handleViewportResize(nextVp.width, nextVp.height);
    });
  }

  public setZoom(zoom: number): void {
    this.sceneInstance?.setZoom(zoom);
  }

  public setScrollProgress(progress: number): void {
    this.sceneInstance?.setScrollProgress(progress);
  }

  public setLayerVisibility(map: LayerVisibilityMap): void {
    this.sceneInstance?.setLayerVisibility(map);
  }

  public resetCamera(): void {
    this.sceneInstance?.resetCamera();
  }

  public destroy(): void {
    this.resizeManager.disconnect();
    if (this.game) {
      this.game.destroy(true);
      this.game = null;
    }
    this.sceneInstance = null;
  }
}

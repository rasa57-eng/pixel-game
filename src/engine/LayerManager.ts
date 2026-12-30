import Phaser from 'phaser';
import { ASSET_REGISTRY } from './assetRegistry';
import type { LayerItemConfig, LayerVisibilityMap } from './types';
import { ANCHOR_MAP } from './types';

export interface ManagedLayerObject {
  config: LayerItemConfig;
  gameObject: Phaser.GameObjects.Image | Phaser.GameObjects.TileSprite;
  baseX: number;
  baseY: number;
  baseScaleX: number;
  baseScaleY: number;
  baseRotation: number;
  baseAlpha: number;
  parallaxX: number;
  parallaxY: number;
  driftOffsetX: number;
  driftOffsetY: number;
}

/**
 * LayerManager mengurutkan layer berdasarkan depth, membuat sprite/tileSprite,
 * menerapkan anchor/origin, scale, alpha, rotation, dan menjaga rasio aspek gambar.
 */
export class LayerManager {
  private readonly items: ManagedLayerObject[] = [];
  private readonly itemMap = new Map<string, ManagedLayerObject>();

  public buildLayers(scene: Phaser.Scene, sortedConfigs: LayerItemConfig[]): ManagedLayerObject[] {
    this.clear();

    for (const cfg of sortedConfigs) {
      const asset = ASSET_REGISTRY[cfg.assetId];
      if (!asset) continue;

      const anchorKey = cfg.anchor ?? asset.defaultAnchor;
      const anchor = ANCHOR_MAP[anchorKey];
      const scale = cfg.scale ?? 1;
      const alpha = cfg.alpha ?? 1;
      const rotation = cfg.rotation ?? 0;

      let gameObject: Phaser.GameObjects.Image | Phaser.GameObjects.TileSprite;

      if (cfg.kind === 'tile' || cfg.tileRepeatX) {
        const tileW = cfg.width ?? asset.width;
        const tileH = cfg.height ?? asset.height;
        const ts = scene.add.tileSprite(cfg.x, cfg.y, tileW, tileH, asset.key);
        ts.setOrigin(anchor.x, anchor.y);
        ts.setDepth(cfg.depth);
        ts.setAlpha(alpha);
        ts.setRotation(rotation);
        ts.setScrollFactor(0); // Parallax dikendalikan secara eksplisit oleh ParallaxController
        gameObject = ts;
      } else {
        const img = scene.add.image(cfg.x, cfg.y, asset.key);
        img.setOrigin(anchor.x, anchor.y);
        if (cfg.width && cfg.height) {
          // Pertahankan aspect ratio saat target box diberikan
          const sx = cfg.width / asset.width;
          const sy = cfg.height / asset.height;
          img.setScale(sx, sy);
        } else {
          img.setScale(scale);
        }
        img.setDepth(cfg.depth);
        img.setAlpha(alpha);
        img.setRotation(rotation);
        img.setFlipX(Boolean(cfg.flipX));
        img.setScrollFactor(0); // Parallax dikendalikan secara eksplisit oleh ParallaxController
        gameObject = img;
      }

      gameObject.setVisible(cfg.visible !== false);

      const managed: ManagedLayerObject = {
        config: cfg,
        gameObject,
        baseX: cfg.x,
        baseY: cfg.y,
        baseScaleX: gameObject.scaleX,
        baseScaleY: gameObject.scaleY,
        baseRotation: rotation,
        baseAlpha: alpha,
        parallaxX: cfg.parallax,
        parallaxY: cfg.parallaxY ?? cfg.parallax,
        driftOffsetX: 0,
        driftOffsetY: 0,
      };

      this.items.push(managed);
      this.itemMap.set(cfg.id, managed);
    }

    return this.items;
  }

  public getLayers(): ManagedLayerObject[] {
    return this.items;
  }

  public setVisibilityMap(map: LayerVisibilityMap): void {
    for (const [id, visible] of Object.entries(map)) {
      const item = this.itemMap.get(id);
      if (item) {
        item.gameObject.setVisible(visible);
      }
    }
  }

  public clear(): void {
    for (const item of this.items) {
      item.gameObject.destroy();
    }
    this.items.length = 0;
    this.itemMap.clear();
  }
}

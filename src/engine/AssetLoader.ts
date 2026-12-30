import Phaser from 'phaser';
import { ASSET_REGISTRY } from './assetRegistry';
import type { SceneConfig } from './types';

/**
 * AssetLoader bertugas memuat tekstur gambar nyata Phase 1 ke cache Phaser
 * serta membangkitkan tekstur prosedural terlabel untuk slot langit/awan/bukit.
 */
export class AssetLoader {
  private readonly loadedKeys = new Set<string>();

  public preloadSceneAssets(scene: Phaser.Scene, config: SceneConfig): void {
    const neededIds = new Set(config.layers.map((l) => l.assetId));

    for (const id of neededIds) {
      const entry = ASSET_REGISTRY[id];
      if (!entry) continue;

      if (this.loadedKeys.has(entry.key) || scene.textures.exists(entry.key)) {
        continue;
      }

      if (entry.status === 'ready' && entry.src) {
        scene.load.image(entry.key, entry.src);
        this.loadedKeys.add(entry.key);
      } else {
        this.ensureProceduralTexture(scene, entry.key, entry.width, entry.height);
        this.loadedKeys.add(entry.key);
      }
    }
  }

  public ensureProceduralTexture(
    scene: Phaser.Scene,
    key: string,
    width: number,
    height: number
  ): void {
    if (scene.textures.exists(key)) return;

    const canvas = document.createElement('canvas');
    canvas.width = Math.min(width, 1600);
    canvas.height = Math.min(height, 1600);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    switch (key) {
      case 'sky-bg-morning': {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#B9D6ED');
        g.addColorStop(0.5, '#E7EEDB');
        g.addColorStop(0.82, '#FAF1D7');
        g.addColorStop(1, '#F6E8BF');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        break;
      }
      case 'sky-sun': {
        const r = Math.min(w, h) * 0.45;
        const g = ctx.createRadialGradient(w / 2, h / 2, r * 0.08, w / 2, h / 2, r);
        g.addColorStop(0, 'rgba(255, 250, 224, 0.96)');
        g.addColorStop(0.32, 'rgba(255, 238, 179, 0.55)');
        g.addColorStop(1, 'rgba(255, 238, 179, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        break;
      }
      case 'sky-cloud-far':
      case 'sky-cloud-mid': {
        const alpha = key === 'sky-cloud-far' ? 0.72 : 0.58;
        ctx.fillStyle = `rgba(255, 252, 245, ${alpha})`;
        const puffs = [
          [0.24, 0.62, 0.16],
          [0.39, 0.48, 0.22],
          [0.57, 0.44, 0.24],
          [0.74, 0.58, 0.17],
          [0.48, 0.64, 0.2],
        ];
        ctx.beginPath();
        for (const [px, py, pr] of puffs) {
          ctx.moveTo(w * px + h * pr, h * py);
          ctx.arc(w * px, h * py, h * pr * 1.15, 0, Math.PI * 2);
        }
        ctx.fill();
        break;
      }
      case 'landscape-mountains': {
        ctx.fillStyle = 'rgba(134, 158, 172, 0.52)';
        ctx.beginPath();
        ctx.moveTo(0, h);
        ctx.lineTo(0, h * 0.62);
        ctx.quadraticCurveTo(w * 0.14, h * 0.26, w * 0.28, h * 0.54);
        ctx.quadraticCurveTo(w * 0.46, h * 0.12, w * 0.63, h * 0.46);
        ctx.quadraticCurveTo(w * 0.8, h * 0.18, w, h * 0.5);
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'landscape-hills-far': {
        const g = ctx.createLinearGradient(0, h * 0.25, 0, h);
        g.addColorStop(0, '#9FB79B');
        g.addColorStop(1, '#84A383');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, h);
        ctx.lineTo(0, h * 0.45);
        ctx.bezierCurveTo(w * 0.22, h * 0.16, w * 0.45, h * 0.58, w * 0.68, h * 0.34);
        ctx.bezierCurveTo(w * 0.82, h * 0.18, w * 0.94, h * 0.38, w, h * 0.42);
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'landscape-hills-near': {
        const g = ctx.createLinearGradient(0, h * 0.18, 0, h);
        g.addColorStop(0, '#7EA468');
        g.addColorStop(1, '#587F49');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, h);
        ctx.lineTo(0, h * 0.38);
        ctx.bezierCurveTo(w * 0.26, h * 0.14, w * 0.52, h * 0.48, w * 0.78, h * 0.24);
        ctx.bezierCurveTo(w * 0.9, h * 0.14, w * 0.96, h * 0.28, w, h * 0.32);
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();
        break;
      }
      default: {
        // Explicit labeled placeholder for any unknown/missing asset
        ctx.fillStyle = 'rgba(224, 198, 166, 0.45)';
        ctx.strokeStyle = '#6F604F';
        ctx.lineWidth = 4;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeRect(2, 2, w - 4, h - 4);
        ctx.fillStyle = '#3A3026';
        ctx.font = 'bold 20px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`PLACEHOLDER: ${key}`, w / 2, h / 2);
      }
    }

    scene.textures.addCanvas(key, canvas);
  }
}

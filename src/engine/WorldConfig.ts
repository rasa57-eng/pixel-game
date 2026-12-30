import { ASSET_REGISTRY } from './assetRegistry';
import type { SceneConfig, ValidationResult } from './types';
import { ANCHOR_MAP } from './types';

/**
 * Validasi runtime konfigurasi scene JSON agar kesalahan schema terdeteksi sejak boot.
 */
export function validateSceneConfig(config: SceneConfig): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!config || typeof config !== 'object') {
    return { valid: false, errors: ['SceneConfig harus berupa objek JSON.'], warnings };
  }

  if (!config.id || typeof config.id !== 'string') {
    errors.push('Field wajib `id` tidak valid.');
  }
  if (!config.title || typeof config.title !== 'string') {
    errors.push('Field wajib `title` tidak valid.');
  }

  // World bounds
  const w = config.world;
  if (!w || w.width <= 0 || w.height <= 0 || w.designWidth <= 0 || w.designHeight <= 0) {
    errors.push('Dimensi `world` (width, height, designWidth, designHeight) harus > 0.');
  }

  // Camera
  const c = config.camera;
  if (!c) {
    errors.push('Field wajib `camera` tidak ditemukan.');
  } else {
    if (c.minZoom <= 0 || c.maxZoom < c.minZoom) {
      errors.push('Rentang `camera.minZoom` / `camera.maxZoom` tidak valid.');
    }
    if (c.zoom < c.minZoom || c.zoom > c.maxZoom) {
      warnings.push(`camera.zoom (${c.zoom}) berada di luar [${c.minZoom}, ${c.maxZoom}], akan di-clamp.`);
    }
    if (!['vertical', 'horizontal', 'free'].includes(c.mode)) {
      errors.push(`camera.mode tidak dikenal: ${String(c.mode)}`);
    }
  }

  // Layers
  if (!Array.isArray(config.layers) || config.layers.length === 0) {
    errors.push('`layers` harus berupa array dengan minimal 1 layer.');
  } else {
    const seenIds = new Set<string>();
    for (const layer of config.layers) {
      if (!layer.id || typeof layer.id !== 'string') {
        errors.push('Setiap layer harus memiliki `id` string.');
        continue;
      }
      if (seenIds.has(layer.id)) {
        errors.push(`Duplikasi layer.id terdeteksi: "${layer.id}".`);
      }
      seenIds.add(layer.id);

      const asset = ASSET_REGISTRY[layer.assetId];
      if (!asset) {
        errors.push(`Layer "${layer.id}" merujuk assetId tidak dikenal: "${layer.assetId}".`);
      } else if (asset.status === 'procedural' && layer.kind !== 'procedural') {
        warnings.push(`Layer "${layer.id}" memakai aset prosedural "${layer.assetId}".`);
      }

      if (typeof layer.depth !== 'number' || layer.depth < 0) {
        errors.push(`Layer "${layer.id}": depth harus >= 0.`);
      }
      if (typeof layer.parallax !== 'number' || layer.parallax < 0 || layer.parallax > 1.5) {
        warnings.push(`Layer "${layer.id}": parallax (${layer.parallax}) di luar rentang rekomendasi [0, 1.5].`);
      }
      if (layer.scale !== undefined && layer.scale <= 0) {
        errors.push(`Layer "${layer.id}": scale harus > 0.`);
      }
      if (layer.alpha !== undefined && (layer.alpha < 0 || layer.alpha > 1)) {
        errors.push(`Layer "${layer.id}": alpha harus di antara 0 dan 1.`);
      }
      if (layer.anchor && !(layer.anchor in ANCHOR_MAP)) {
        errors.push(`Layer "${layer.id}": anchor "${layer.anchor}" tidak valid.`);
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

export class WorldConfig {
  public readonly config: SceneConfig;
  public readonly validation: ValidationResult;

  constructor(config: SceneConfig) {
    this.validation = validateSceneConfig(config);
    if (!this.validation.valid) {
      throw new Error(`Invalid SceneConfig "${config.id}":\n- ${this.validation.errors.join('\n- ')}`);
    }
    this.config = config;
  }

  public getSortedLayers() {
    return [...this.config.layers].sort((a, b) => a.depth - b.depth);
  }
}

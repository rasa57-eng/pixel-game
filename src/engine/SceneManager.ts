import { WorldConfig } from './WorldConfig';
import type { SceneConfig } from './types';

/**
 * SceneManager mengelola daftar konfigurasi scene berbasis data,
 * validasi, serta pergantian scene aktif.
 */
export class SceneManager {
  private readonly scenes = new Map<string, WorldConfig>();
  private activeId: string | null = null;

  public register(config: SceneConfig): WorldConfig {
    const validated = new WorldConfig(config);
    this.scenes.set(config.id, validated);
    if (!this.activeId) {
      this.activeId = config.id;
    }
    return validated;
  }

  public getActive(): WorldConfig | null {
    return this.activeId ? this.scenes.get(this.activeId) ?? null : null;
  }

  public setActive(sceneId: string): WorldConfig {
    const found = this.scenes.get(sceneId);
    if (!found) {
      throw new Error(`Scene "${sceneId}" belum terdaftar di SceneManager.`);
    }
    this.activeId = sceneId;
    return found;
  }

  public list(): SceneConfig[] {
    return [...this.scenes.values()].map((wc) => wc.config);
  }
}

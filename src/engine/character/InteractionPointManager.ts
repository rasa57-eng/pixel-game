import type { CharacterId, CharacterState, InteractionPointConfig } from './types';

/**
 * Mengelola interaction points berbasis JSON yang terpisah dari konten undangan.
 */
export class InteractionPointManager {
  private readonly points: InteractionPointConfig[];

  constructor(points: InteractionPointConfig[]) {
    this.points = points;
  }

  public getAll(): InteractionPointConfig[] {
    return this.points;
  }

  public findNearest(
    x: number,
    y: number,
    characterId: CharacterId,
    state: CharacterState
  ): InteractionPointConfig | null {
    let best: InteractionPointConfig | null = null;
    let bestDist = Infinity;

    for (const pt of this.points) {
      if (!pt.allowedCharacters.includes(characterId)) continue;
      if (!pt.allowedStates.includes(state)) continue;
      const dist = Math.hypot(x - pt.x, y - pt.y);
      if (dist <= pt.radius && dist < bestDist) {
        best = pt;
        bestDist = dist;
      }
    }
    return best;
  }

  public findByTap(
    worldX: number,
    worldY: number,
    characterId: CharacterId
  ): InteractionPointConfig | null {
    for (const pt of this.points) {
      if (!pt.allowedCharacters.includes(characterId)) continue;
      if (pt.trigger === 'proximity') continue;
      if (Math.hypot(worldX - pt.x, worldY - pt.y) <= pt.radius * 0.9) {
        return pt;
      }
    }
    return null;
  }
}

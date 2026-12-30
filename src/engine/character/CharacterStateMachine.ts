import type { CharacterState } from './types';

const ALLOWED_TRANSITIONS: Record<CharacterState, CharacterState[]> = {
  idle: ['walking', 'turning', 'greeting', 'interacting', 'switching'],
  walking: ['idle', 'turning', 'greeting', 'interacting', 'switching'],
  turning: ['walking', 'idle', 'switching'],
  greeting: ['idle', 'switching'],
  interacting: ['idle', 'switching'],
  switching: ['idle'],
};

/**
 * Finite State Machine terkendali untuk mencegah transisi ilegal,
 * re-trigger animasi yang sama tiap frame, dan stuck state saat scene berubah.
 */
export class CharacterStateMachine {
  private current: CharacterState = 'idle';
  private stateElapsedMs = 0;
  private oneShotDurationMs: number | null = null;
  private returnState: CharacterState = 'idle';
  private destroyed = false;

  public getState(): CharacterState {
    return this.current;
  }

  public getElapsedMs(): number {
    return this.stateElapsedMs;
  }

  public canTransitionTo(next: CharacterState): boolean {
    if (this.destroyed) return false;
    if (next === this.current) return false;
    return ALLOWED_TRANSITIONS[this.current].includes(next);
  }

  public transition(
    next: CharacterState,
    options?: { durationMs?: number; returnState?: CharacterState; force?: boolean }
  ): boolean {
    if (this.destroyed) return false;
    if (!options?.force && !this.canTransitionTo(next)) {
      return false;
    }

    this.current = next;
    this.stateElapsedMs = 0;
    this.oneShotDurationMs = options?.durationMs ?? null;
    this.returnState = options?.returnState ?? 'idle';
    return true;
  }

  public update(deltaMs: number): { autoCompleted: boolean; nextState: CharacterState } {
    if (this.destroyed) {
      return { autoCompleted: false, nextState: this.current };
    }

    this.stateElapsedMs += deltaMs;
    if (this.oneShotDurationMs !== null && this.stateElapsedMs >= this.oneShotDurationMs) {
      const target = this.returnState;
      this.current = target;
      this.stateElapsedMs = 0;
      this.oneShotDurationMs = null;
      this.returnState = 'idle';
      return { autoCompleted: true, nextState: target };
    }

    return { autoCompleted: false, nextState: this.current };
  }

  public cancelToIdle(): void {
    this.current = 'idle';
    this.stateElapsedMs = 0;
    this.oneShotDurationMs = null;
    this.returnState = 'idle';
  }

  public destroy(): void {
    this.cancelToIdle();
    this.destroyed = true;
  }
}

import { ANIMATION_REGISTRY } from './animationRegistry';
import { CHARACTER_ORDER, CHARACTER_REGISTRY, DEFAULT_WALKABLE_BOUNDS } from './characterRegistry';
import { CharacterStateMachine } from './CharacterStateMachine';
import { InteractionPointManager } from './InteractionPointManager';
import type {
  CharacterDefinition,
  CharacterEventPayload,
  CharacterId,
  CharacterState,
  FacingDirection,
  InteractionPointConfig,
  WalkableBounds,
} from './types';

export interface CharacterRenderSnapshot {
  characterId: CharacterId;
  displayName: string;
  state: CharacterState;
  facing: FacingDirection;
  x: number;
  y: number;
  alpha: number;
  scaleX: number;
  scaleY: number;
  frameKey: string;
  nearbyInteraction: InteractionPointConfig | null;
}

/**
 * CharacterManager menjaga SATU karakter aktif, mencegah overlap/duplikasi sprite,
 * menangani wrap-around switch dengan transisi exit -> swap -> enter, dan mengunci
 * kaki karakter terhadap ground line.
 */
export class CharacterManager {
  private activeId: CharacterId = 'male';
  private pendingId: CharacterId | null = null;
  private switchPhase: 'none' | 'exit' | 'enter' = 'none';
  private switchElapsedMs = 0;
  private readonly switchHalfMs = 190;

  private x: number;
  private y: number;
  private targetX: number | null = null;
  private inputDir: -1 | 0 | 1 = 0;
  private facing: FacingDirection;
  private animFrameIdx = 0;
  private animAccumMs = 0;
  private activeAnimId = '';
  private destroyed = false;

  private readonly fsm = new CharacterStateMachine();
  private readonly bounds: WalkableBounds;
  private readonly interactions: InteractionPointManager;
  private readonly onEvent?: (evt: CharacterEventPayload) => void;

  constructor(
    interactionPoints: InteractionPointConfig[],
    options?: {
      initialCharacter?: CharacterId;
      bounds?: WalkableBounds;
      onEvent?: (evt: CharacterEventPayload) => void;
    }
  ) {
    this.bounds = options?.bounds ?? DEFAULT_WALKABLE_BOUNDS;
    this.interactions = new InteractionPointManager(interactionPoints);
    this.onEvent = options?.onEvent;
    this.activeId = options?.initialCharacter ?? 'male';

    const def = this.getDefinition();
    this.x = def.defaultPosition.x;
    this.y = this.bounds.groundY;
    this.facing = def.defaultFacing;
    this.activeAnimId = def.animations.idle;
  }

  public getDefinition(): CharacterDefinition {
    return CHARACTER_REGISTRY[this.activeId];
  }

  public getActiveId(): CharacterId {
    return this.activeId;
  }

  public getState(): CharacterState {
    return this.fsm.getState();
  }

  public isSwitching(): boolean {
    return this.switchPhase !== 'none';
  }

  public setMoveDirection(dir: -1 | 0 | 1): void {
    if (this.destroyed || this.isSwitching()) return;
    this.inputDir = dir;
    if (dir !== 0) {
      this.targetX = null;
      this.applyFacing(dir < 0 ? 'left' : 'right');
      this.enterWalking();
    } else if (this.fsm.getState() === 'walking' && this.targetX === null) {
      this.fsm.transition('idle');
      this.emit('state_change');
    }
  }

  public walkToX(worldX: number): void {
    if (this.destroyed || this.isSwitching()) return;
    const clamped = Math.max(this.bounds.minX, Math.min(this.bounds.maxX, worldX));
    if (Math.abs(clamped - this.x) < 12) return;
    this.targetX = clamped;
    this.applyFacing(clamped < this.x ? 'left' : 'right');
    this.enterWalking();
  }

  public triggerGreeting(): boolean {
    if (this.destroyed || this.isSwitching()) return false;
    const def = this.getDefinition();
    const anim = ANIMATION_REGISTRY[def.animations.greeting];
    const ok = this.fsm.transition('greeting', {
      durationMs: anim?.durationMs ?? 950,
      returnState: 'idle',
    });
    if (ok) {
      this.targetX = null;
      this.emit('state_change');
    }
    return ok;
  }

  public triggerInteract(): InteractionPointConfig | null {
    if (this.destroyed || this.isSwitching()) return null;
    const near = this.interactions.findNearest(this.x, this.y, this.activeId, this.fsm.getState());
    if (!near) {
      this.triggerGreeting();
      return null;
    }
    const def = this.getDefinition();
    const anim = ANIMATION_REGISTRY[def.animations.interaction];
    const ok = this.fsm.transition('interacting', {
      durationMs: anim?.durationMs ?? 1050,
      returnState: 'idle',
    });
    if (ok) {
      this.targetX = null;
      this.onEvent?.({
        type: 'interact',
        characterId: this.activeId,
        state: 'interacting',
        facing: this.facing,
        x: this.x,
        y: this.y,
        interaction: near,
      });
    }
    return near;
  }

  public switchNext(): boolean {
    const idx = CHARACTER_ORDER.indexOf(this.activeId);
    const nextIdx = (idx + 1) % CHARACTER_ORDER.length;
    return this.switchTo(CHARACTER_ORDER[nextIdx]);
  }

  public switchPrevious(): boolean {
    const idx = CHARACTER_ORDER.indexOf(this.activeId);
    const prevIdx = (idx - 1 + CHARACTER_ORDER.length) % CHARACTER_ORDER.length;
    return this.switchTo(CHARACTER_ORDER[prevIdx]);
  }

  public switchTo(nextId: CharacterId): boolean {
    if (this.destroyed || this.isSwitching() || nextId === this.activeId) return false;
    this.pendingId = nextId;
    this.switchPhase = 'exit';
    this.switchElapsedMs = 0;
    this.targetX = null;
    this.inputDir = 0;
    this.fsm.transition('switching', { force: true });
    this.emit('switch');
    return true;
  }

  public update(deltaMs: number): CharacterRenderSnapshot {
    if (this.destroyed) return this.getSnapshot();

    const dtSec = deltaMs / 1000;
    const def = this.getDefinition();

    // Handle exit -> swap -> enter transition
    if (this.switchPhase !== 'none') {
      this.switchElapsedMs += deltaMs;
      if (this.switchPhase === 'exit' && this.switchElapsedMs >= this.switchHalfMs) {
        if (this.pendingId) {
          this.activeId = this.pendingId;
          this.pendingId = null;
          this.animFrameIdx = 0;
          this.animAccumMs = 0;
          this.activeAnimId = this.getDefinition().animations.idle;
        }
        this.switchPhase = 'enter';
        this.switchElapsedMs = 0;
        this.emit('switch');
      } else if (this.switchPhase === 'enter' && this.switchElapsedMs >= this.switchHalfMs) {
        this.switchPhase = 'none';
        this.switchElapsedMs = 0;
        this.fsm.cancelToIdle();
        this.emit('state_change');
      }
      return this.getSnapshot();
    }

    // Update FSM one-shot timers
    const fsmTick = this.fsm.update(deltaMs);
    if (fsmTick.autoCompleted) {
      this.emit('state_change');
    }

    // Movement when walking
    if (this.fsm.getState() === 'walking') {
      let moved = false;
      if (this.inputDir !== 0) {
        this.x += this.inputDir * def.moveSpeed * dtSec;
        moved = true;
      } else if (this.targetX !== null) {
        const diff = this.targetX - this.x;
        const step = def.moveSpeed * dtSec;
        if (Math.abs(diff) <= step) {
          this.x = this.targetX;
          this.targetX = null;
          this.fsm.transition('idle');
          this.emit('state_change');
        } else {
          this.x += Math.sign(diff) * step;
          moved = true;
        }
      }
      this.x = Math.max(this.bounds.minX, Math.min(this.bounds.maxX, this.x));
      if (moved) this.emit('move');
    }

    // Ground-line invariant
    this.y = this.bounds.groundY;

    // Frame-by-frame animation advancement
    const animId = this.resolveAnimationId();
    if (animId !== this.activeAnimId) {
      this.activeAnimId = animId;
      this.animFrameIdx = 0;
      this.animAccumMs = 0;
    }

    const anim = ANIMATION_REGISTRY[this.activeAnimId];
    if (anim && anim.frames.length > 1) {
      const frameInterval = 1000 / Math.max(1, anim.frameRate);
      this.animAccumMs += deltaMs;
      while (this.animAccumMs >= frameInterval) {
        this.animAccumMs -= frameInterval;
        this.animFrameIdx = (this.animFrameIdx + 1) % anim.frames.length;
      }
    }

    return this.getSnapshot();
  }

  public getSnapshot(): CharacterRenderSnapshot {
    const def = this.getDefinition();
    const anim = ANIMATION_REGISTRY[this.resolveAnimationId()] ?? ANIMATION_REGISTRY[def.animations.idle];
    const frameKey = anim.frames[this.animFrameIdx % anim.frames.length];

    let alpha = 1;
    let switchScale = 1;
    if (this.switchPhase === 'exit') {
      const p = Math.min(1, this.switchElapsedMs / this.switchHalfMs);
      alpha = 1 - p;
      switchScale = 1 - p * 0.14;
    } else if (this.switchPhase === 'enter') {
      const p = Math.min(1, this.switchElapsedMs / this.switchHalfMs);
      alpha = p;
      switchScale = 0.86 + p * 0.14;
    }

    const flipSign = this.facing === 'left' ? -1 : 1;
    const near = this.interactions.findNearest(this.x, this.y, this.activeId, this.fsm.getState());

    return {
      characterId: this.activeId,
      displayName: def.displayName,
      state: this.fsm.getState(),
      facing: this.facing,
      x: this.x,
      y: this.y,
      alpha,
      scaleX: def.scale * switchScale * flipSign,
      scaleY: def.scale * switchScale,
      frameKey,
      nearbyInteraction: near,
    };
  }

  public destroy(): void {
    this.destroyed = true;
    this.switchPhase = 'none';
    this.pendingId = null;
    this.targetX = null;
    this.fsm.destroy();
  }

  private resolveAnimationId(): string {
    const def = this.getDefinition();
    switch (this.fsm.getState()) {
      case 'walking':
        return def.animations.walk;
      case 'turning':
        return def.animations.turn;
      case 'greeting':
        return def.animations.greeting;
      case 'interacting':
        return def.animations.interaction;
      default:
        return def.animations.idle;
    }
  }

  private applyFacing(dir: FacingDirection): void {
    this.facing = dir;
  }

  private enterWalking(): void {
    if (this.fsm.getState() !== 'walking') {
      this.fsm.transition('walking');
      this.emit('state_change');
    }
  }

  private emit(type: CharacterEventPayload['type']): void {
    this.onEvent?.({
      type,
      characterId: this.activeId,
      state: this.fsm.getState(),
      facing: this.facing,
      x: this.x,
      y: this.y,
    });
  }
}

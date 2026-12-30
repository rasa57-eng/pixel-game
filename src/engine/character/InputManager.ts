export interface InputCallbacks {
  onMoveDir?: (dir: -1 | 0 | 1) => void;
  onGreet?: () => void;
  onInteract?: () => void;
  onSwitch?: () => void;
}

/**
 * InputManager menyatukan input keyboard desktop (A/D, ArrowLeft/Right, G, E, Q)
 * serta membersihkan seluruh event listener secara penuh saat destroy.
 */
export class InputManager {
  private readonly pressed = new Set<string>();
  private readonly callbacks: InputCallbacks;
  private boundKeyDown: (e: KeyboardEvent) => void;
  private boundKeyUp: (e: KeyboardEvent) => void;
  private destroyed = false;

  constructor(callbacks: InputCallbacks) {
    this.callbacks = callbacks;

    this.boundKeyDown = (e: KeyboardEvent) => {
      if (this.destroyed) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const key = e.key.toLowerCase();
      this.pressed.add(key);

      if (key === 'g') {
        this.callbacks.onGreet?.();
      } else if (key === 'e' || key === 'enter') {
        this.callbacks.onInteract?.();
      } else if (key === 'q') {
        this.callbacks.onSwitch?.();
      }
      this.emitDirection();
    };

    this.boundKeyUp = (e: KeyboardEvent) => {
      if (this.destroyed) return;
      this.pressed.delete(e.key.toLowerCase());
      this.emitDirection();
    };

    window.addEventListener('keydown', this.boundKeyDown);
    window.addEventListener('keyup', this.boundKeyUp);
  }

  private emitDirection(): void {
    const left = this.pressed.has('a') || this.pressed.has('arrowleft');
    const right = this.pressed.has('d') || this.pressed.has('arrowright');
    if (left && !right) this.callbacks.onMoveDir?.(-1);
    else if (right && !left) this.callbacks.onMoveDir?.(1);
    else this.callbacks.onMoveDir?.(0);
  }

  public destroy(): void {
    this.destroyed = true;
    this.pressed.clear();
    window.removeEventListener('keydown', this.boundKeyDown);
    window.removeEventListener('keyup', this.boundKeyUp);
  }
}

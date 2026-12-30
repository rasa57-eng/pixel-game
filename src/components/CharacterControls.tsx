import type { CharacterId, CharacterState, InteractionPointConfig } from '../engine/character/types';

export interface CharacterControlsProps {
  activeCharacterId: CharacterId;
  activeCharacterName: string;
  state: CharacterState;
  isSwitching: boolean;
  nearbyInteraction: InteractionPointConfig | null;
  onPrev: () => void;
  onNext: () => void;
  onSwitch: () => void;
  onGreet: () => void;
  onInteract: () => void;
}

export function CharacterControls({
  activeCharacterName,
  state,
  isSwitching,
  nearbyInteraction,
  onPrev,
  onNext,
  onSwitch,
  onGreet,
  onInteract,
}: CharacterControlsProps) {
  return (
    <div className="pgw-char-bar" role="region" aria-label="Kontrol Karakter">
      <div className="pgw-char-status" aria-live="polite">
        <strong>{activeCharacterName}</strong>
        <span>State: {state}</span>
      </div>

      <div className="pgw-char-actions">
        <button type="button" onClick={onPrev} disabled={isSwitching} aria-label="Karakter Sebelumnya">
          ◀ Prev
        </button>
        <button type="button" onClick={onSwitch} disabled={isSwitching} aria-label="Ganti Karakter">
          ⇄ Switch
        </button>
        <button type="button" onClick={onNext} disabled={isSwitching} aria-label="Karakter Berikutnya">
          Next ▶
        </button>
        <button type="button" onClick={onGreet} disabled={isSwitching || state === 'greeting'} aria-label="Sapa">
          👋 Sapa
        </button>
        <button
          type="button"
          onClick={onInteract}
          disabled={isSwitching}
          aria-label={nearbyInteraction ? nearbyInteraction.promptText : 'Interaksi'}
        >
          ✦ {nearbyInteraction ? nearbyInteraction.promptText : 'Interaksi'}
        </button>
      </div>
    </div>
  );
}

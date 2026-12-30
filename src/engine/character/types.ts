export type CharacterId = 'male' | 'female';

export type FacingDirection = 'left' | 'right';

export type CharacterState =
  | 'idle'
  | 'walking'
  | 'turning'
  | 'greeting'
  | 'interacting'
  | 'switching';

export interface AnimationDefinition {
  id: string;
  frames: string[];
  frameRate: number;
  repeat: number; // -1 = loop terus menerus, 0 = satu kali
  yoyo?: boolean;
  onCompleteState?: CharacterState;
  durationMs?: number;
  origin: { x: number; y: number };
  fallback?: boolean;
}

export interface CharacterDefinition {
  id: CharacterId;
  displayName: string;
  shortLabel: string;
  animations: {
    idle: string;
    walk: string;
    turn: string;
    greeting: string;
    interaction: string;
  };
  scale: number;
  anchor: { x: number; y: number };
  defaultFacing: FacingDirection;
  hitArea: { width: number; height: number };
  defaultPosition: { x: number; y: number };
  moveSpeed: number;
  availableStates: CharacterState[];
  interactionTargets?: string[];
}

export interface InteractionPointConfig {
  id: string;
  label: string;
  promptText: string;
  x: number;
  y: number;
  radius: number;
  trigger: 'tap' | 'proximity' | 'both';
  allowedCharacters: CharacterId[];
  allowedStates: CharacterState[];
  eventName: string;
  payload?: Record<string, string>;
}

export interface CharacterEventPayload {
  type: 'state_change' | 'switch' | 'interact' | 'move';
  characterId: CharacterId;
  state: CharacterState;
  facing: FacingDirection;
  x: number;
  y: number;
  interaction?: InteractionPointConfig;
}

export interface WalkableBounds {
  minX: number;
  maxX: number;
  groundY: number;
}

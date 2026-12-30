import type { CharacterDefinition, CharacterId, WalkableBounds } from './types';

export const CHARACTER_ORDER: CharacterId[] = ['male', 'female'];

export const DEFAULT_WALKABLE_BOUNDS: WalkableBounds = {
  minX: 165,
  maxX: 980,
  groundY: 960,
};

export const CHARACTER_REGISTRY: Record<CharacterId, CharacterDefinition> = {
  male: {
    id: 'male',
    displayName: 'Pengantin Pria (Melayu)',
    shortLabel: 'Pria',
    animations: {
      idle: 'male-idle',
      walk: 'male-walk',
      turn: 'male-turn',
      greeting: 'male-greeting',
      interaction: 'male-interaction',
    },
    scale: 0.68,
    anchor: { x: 0.5, y: 1 },
    defaultFacing: 'right',
    hitArea: { width: 96, height: 170 },
    defaultPosition: { x: 520, y: 960 },
    moveSpeed: 210,
    availableStates: ['idle', 'walking', 'turning', 'greeting', 'interacting', 'switching'],
    interactionTargets: ['story-board', 'cottage-door', 'mailbox-rsvp', 'receptionist-npc', 'glasshouse-gate'],
  },
  female: {
    id: 'female',
    displayName: 'Pengantin Wanita (Melayu)',
    shortLabel: 'Wanita',
    animations: {
      idle: 'female-idle',
      walk: 'female-walk',
      turn: 'female-turn',
      greeting: 'female-greeting',
      interaction: 'female-interaction',
    },
    scale: 0.66,
    anchor: { x: 0.5, y: 1 },
    defaultFacing: 'right',
    hitArea: { width: 92, height: 164 },
    defaultPosition: { x: 520, y: 960 },
    moveSpeed: 200,
    availableStates: ['idle', 'walking', 'turning', 'greeting', 'interacting', 'switching'],
    interactionTargets: ['story-board', 'cottage-door', 'mailbox-rsvp', 'receptionist-npc', 'glasshouse-gate'],
  },
};

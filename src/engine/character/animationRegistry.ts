import type { AnimationDefinition } from './types';

/**
 * Pemetaan nama frame AKTUAL dari aset Phase 1 (painted_game_world_phase1_v3.zip).
 * Tidak ada nama frame fiktif. Pose turn & interaction memakai fallback terlabel.
 */
export const ANIMATION_REGISTRY: Record<string, AnimationDefinition> = {
  'male-idle': {
    id: 'male-idle',
    frames: ['man-melayu-idle'],
    frameRate: 1,
    repeat: -1,
    origin: { x: 0.5, y: 1 },
  },
  'male-walk': {
    id: 'male-walk',
    frames: [
      'man-melayu-walk-01',
      'man-melayu-walk-02',
      'man-melayu-walk-03',
      'man-melayu-walk-04',
    ],
    frameRate: 7,
    repeat: -1,
    origin: { x: 0.5, y: 1 },
  },
  'male-turn': {
    id: 'male-turn',
    frames: ['man-melayu-idle'],
    frameRate: 1,
    repeat: 0,
    durationMs: 180,
    onCompleteState: 'idle',
    origin: { x: 0.5, y: 1 },
    fallback: true,
  },
  'male-greeting': {
    id: 'male-greeting',
    frames: ['man-melayu-greet'],
    frameRate: 1,
    repeat: 0,
    durationMs: 950,
    onCompleteState: 'idle',
    origin: { x: 0.5, y: 1 },
  },
  'male-interaction': {
    id: 'male-interaction',
    frames: ['man-melayu-greet'],
    frameRate: 1,
    repeat: 0,
    durationMs: 1050,
    onCompleteState: 'idle',
    origin: { x: 0.5, y: 1 },
    fallback: true,
  },
  'female-idle': {
    id: 'female-idle',
    frames: ['woman-melayu-idle'],
    frameRate: 1,
    repeat: -1,
    origin: { x: 0.5, y: 1 },
  },
  'female-walk': {
    id: 'female-walk',
    frames: [
      'woman-melayu-walk-01',
      'woman-melayu-walk-02',
      'woman-melayu-walk-03',
      'woman-melayu-walk-04',
    ],
    frameRate: 7,
    repeat: -1,
    origin: { x: 0.5, y: 1 },
  },
  'female-turn': {
    id: 'female-turn',
    frames: ['woman-melayu-idle'],
    frameRate: 1,
    repeat: 0,
    durationMs: 180,
    onCompleteState: 'idle',
    origin: { x: 0.5, y: 1 },
    fallback: true,
  },
  'female-greeting': {
    id: 'female-greeting',
    frames: ['woman-melayu-greet'],
    frameRate: 1,
    repeat: 0,
    durationMs: 950,
    onCompleteState: 'idle',
    origin: { x: 0.5, y: 1 },
  },
  'female-interaction': {
    id: 'female-interaction',
    frames: ['woman-melayu-greet'],
    frameRate: 1,
    repeat: 0,
    durationMs: 1050,
    onCompleteState: 'idle',
    origin: { x: 0.5, y: 1 },
    fallback: true,
  },
};

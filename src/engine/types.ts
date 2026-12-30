export type AnchorPreset =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'center-left'
  | 'center'
  | 'center-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export type CameraMode = 'vertical' | 'horizontal' | 'free';

export type AssetStatus = 'ready' | 'procedural' | 'placeholder';

export type LayerKind = 'sprite' | 'tile' | 'procedural';

export interface AnchorPoint {
  x: number;
  y: number;
}

export interface AssetRegistryEntry {
  id: string;
  key: string;
  category: 'Sky' | 'Landscape' | 'Architecture' | 'Props' | 'Vegetation' | 'Underground' | 'Effects' | 'Characters' | 'UI';
  layerHint: string;
  src: string | null;
  width: number;
  height: number;
  transparent: boolean;
  defaultAnchor: AnchorPreset;
  status: AssetStatus;
  notes?: string;
}

export interface WorldDimensions {
  width: number;
  height: number;
  designWidth: number;
  designHeight: number;
}

export interface SafeAreaInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface CameraConfig {
  mode: CameraMode;
  zoom: number;
  minZoom: number;
  maxZoom: number;
  followTarget: boolean;
  initialX: number;
  initialY: number;
  safeArea: SafeAreaInsets;
}

export interface DriftAnimation {
  type: 'drift';
  speedX: number;
  speedY?: number;
  wrapWidth?: number;
}

export interface SwayAnimation {
  type: 'sway';
  amplitudeRad: number;
  frequencyHz: number;
  phase?: number;
}

export interface FloatAnimation {
  type: 'float';
  amplitudeY: number;
  frequencyHz: number;
  driftX?: number;
  phase?: number;
}

export interface GlowAnimation {
  type: 'glow';
  color: string;
  radius: number;
  minAlpha: number;
  maxAlpha: number;
  frequencyHz: number;
}

export type LayerAnimationConfig =
  | DriftAnimation
  | SwayAnimation
  | FloatAnimation
  | GlowAnimation;

export interface LayerItemConfig {
  id: string;
  assetId: string;
  kind?: LayerKind;
  x: number;
  y: number;
  depth: number;
  parallax: number;
  parallaxY?: number;
  scale?: number;
  width?: number;
  height?: number;
  anchor?: AnchorPreset;
  alpha?: number;
  rotation?: number;
  flipX?: boolean;
  tileRepeatX?: boolean;
  clipToWorld?: boolean;
  visible?: boolean;
  label?: string;
  animation?: LayerAnimationConfig;
}

export interface SceneConfig {
  id: string;
  title: string;
  description?: string;
  world: WorldDimensions;
  camera: CameraConfig;
  layers: LayerItemConfig[];
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface EngineTelemetry {
  sceneId: string;
  fps: number;
  viewportWidth: number;
  viewportHeight: number;
  cameraX: number;
  cameraY: number;
  zoom: number;
  layerCount: number;
  readyAssetCount: number;
  proceduralAssetCount: number;
  scrollProgress: number;
}

export interface LayerVisibilityMap {
  [layerId: string]: boolean;
}

export const ANCHOR_MAP: Record<AnchorPreset, AnchorPoint> = {
  'top-left': { x: 0, y: 0 },
  'top-center': { x: 0.5, y: 0 },
  'top-right': { x: 1, y: 0 },
  'center-left': { x: 0, y: 0.5 },
  center: { x: 0.5, y: 0.5 },
  'center-right': { x: 1, y: 0.5 },
  'bottom-left': { x: 0, y: 1 },
  'bottom-center': { x: 0.5, y: 1 },
  'bottom-right': { x: 1, y: 1 },
};

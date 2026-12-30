import { useEffect, useRef } from 'react';
import { GameWorld } from '../engine/GameWorld';
import type { EngineTelemetry, LayerVisibilityMap, SceneConfig } from '../engine/types';

export interface GameWorldHostProps {
  sceneConfig: SceneConfig;
  scrollProgress: number;
  zoom: number;
  layerVisibility: LayerVisibilityMap;
  onTelemetry?: (t: EngineTelemetry) => void;
  onReady?: (sceneId: string) => void;
}

/**
 * React wrapper yang memastikan hanya 1 instance Phaser.Game dibuat
 * dan dibersihkan penuh (`destroy(true)`) saat unmount atau StrictMode cleanup.
 */
export function GameWorldHost({
  sceneConfig,
  scrollProgress,
  zoom,
  layerVisibility,
  onTelemetry,
  onReady,
}: GameWorldHostProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<GameWorld | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const world = new GameWorld(el, sceneConfig, { onTelemetry, onReady });
    worldRef.current = world;

    return () => {
      world.destroy();
      worldRef.current = null;
    };
  }, [sceneConfig]);

  useEffect(() => {
    worldRef.current?.setScrollProgress(scrollProgress);
  }, [scrollProgress]);

  useEffect(() => {
    worldRef.current?.setZoom(zoom);
  }, [zoom]);

  useEffect(() => {
    worldRef.current?.setLayerVisibility(layerVisibility);
  }, [layerVisibility]);

  return (
    <div
      ref={containerRef}
      className="pgw-canvas-host"
      aria-label="Painted Game World 2D Engine Viewport"
    />
  );
}

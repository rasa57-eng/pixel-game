import type { EngineTelemetry, LayerItemConfig, LayerVisibilityMap } from '../engine/types';

interface DebugHudProps {
  telemetry: EngineTelemetry | null;
  layers: LayerItemConfig[];
  layerVisibility: LayerVisibilityMap;
  scrollProgress: number;
  zoom: number;
  showSafeArea: boolean;
  onScrollChange: (val: number) => void;
  onZoomChange: (val: number) => void;
  onToggleLayer: (layerId: string) => void;
  onToggleSafeArea: () => void;
  onReset: () => void;
}

export function DebugHud({
  telemetry,
  layers,
  layerVisibility,
  scrollProgress,
  zoom,
  showSafeArea,
  onScrollChange,
  onZoomChange,
  onToggleLayer,
  onToggleSafeArea,
  onReset,
}: DebugHudProps) {
  return (
    <aside className="pgw-hud" aria-label="Engine Inspector Controls">
      <div className="pgw-hud-header">
        <strong>Painted Game World</strong>
        <span>Phase 2 Engine · {telemetry ? `${telemetry.fps} FPS` : 'Init'}</span>
      </div>

      <div className="pgw-hud-row">
        <label htmlFor="pgw-scroll">Scroll ({Math.round(scrollProgress * 100)}%)</label>
        <input
          id="pgw-scroll"
          type="range"
          min={0}
          max={1}
          step={0.005}
          value={scrollProgress}
          onChange={(e) => onScrollChange(parseFloat(e.target.value))}
        />
      </div>

      <div className="pgw-hud-row">
        <label htmlFor="pgw-zoom">Zoom ({zoom.toFixed(2)}×)</label>
        <input
          id="pgw-zoom"
          type="range"
          min={0.7}
          max={1.6}
          step={0.05}
          value={zoom}
          onChange={(e) => onZoomChange(parseFloat(e.target.value))}
        />
      </div>

      <div className="pgw-hud-actions">
        <button type="button" onClick={onToggleSafeArea}>
          {showSafeArea ? 'Sembunyikan Safe Area' : 'Tampilkan Safe Area'}
        </button>
        <button type="button" onClick={onReset}>
          Reset Kamera
        </button>
      </div>

      {telemetry && (
        <div className="pgw-telemetry">
          <span>Cam: {telemetry.cameraX}, {telemetry.cameraY}</span>
          <span>Viewport: {telemetry.viewportWidth}×{telemetry.viewportHeight}</span>
          <span>Layer: {telemetry.layerCount}</span>
          <span>Aset Ready/Proc: {telemetry.readyAssetCount}/{telemetry.proceduralAssetCount}</span>
        </div>
      )}

      <div className="pgw-layer-list">
        {layers.map((layer) => (
          <label key={layer.id} className="pgw-layer-item">
            <input
              type="checkbox"
              checked={layerVisibility[layer.id] !== false}
              onChange={() => onToggleLayer(layer.id)}
            />
            <span>
              <strong>d:{layer.depth}</strong> {layer.label ?? layer.id}
            </span>
            <small>p:{layer.parallax}</small>
          </label>
        ))}
      </div>
    </aside>
  );
}

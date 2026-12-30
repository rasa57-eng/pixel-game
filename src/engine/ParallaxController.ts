import type { CameraController } from './CameraController';
import type { ManagedLayerObject } from './LayerManager';

/**
 * ParallaxController menerapkan rumus:
 *   screenY = baseY - cameraY * parallaxFactor
 *   screenX = baseX - cameraX * parallaxFactor
 * dengan animasi berbasis delta time dan tanpa alokasi objek per frame.
 */
export class ParallaxController {
  private elapsedSec = 0;

  public update(
    layers: ManagedLayerObject[],
    camera: CameraController,
    worldWidth: number,
    deltaSec: number
  ): void {
    this.elapsedSec += deltaSec;
    const camX = camera.x;
    const camY = camera.y;
    const zoom = camera.zoom;
    const t = this.elapsedSec;

    for (let i = 0; i < layers.length; i++) {
      const item = layers[i];
      const obj = item.gameObject;
      if (!obj.visible) continue;

      const anim = item.config.animation;
      let animY = 0;
      let animRot = 0;

      if (anim) {
        if (anim.type === 'drift') {
          item.driftOffsetX += anim.speedX * deltaSec;
          const wrapW = anim.wrapWidth ?? worldWidth + 420;
          if (item.driftOffsetX > wrapW) item.driftOffsetX -= wrapW;
          if (item.driftOffsetX < -wrapW) item.driftOffsetX += wrapW;
          if (anim.speedY) {
            item.driftOffsetY += anim.speedY * deltaSec;
          }
        } else if (anim.type === 'sway') {
          const phase = anim.phase ?? 0;
          animRot = Math.sin(t * Math.PI * 2 * anim.frequencyHz + phase) * anim.amplitudeRad;
        } else if (anim.type === 'float') {
          const phase = anim.phase ?? 0;
          animY = Math.sin(t * Math.PI * 2 * anim.frequencyHz + phase) * anim.amplitudeY;
          if (anim.driftX) {
            item.driftOffsetX += anim.driftX * deltaSec;
            if (item.driftOffsetX > 220) item.driftOffsetX -= 440;
          }
        } else if (anim.type === 'glow') {
          const wave = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * anim.frequencyHz);
          obj.setAlpha(anim.minAlpha + (anim.maxAlpha - anim.minAlpha) * wave);
        }
      }

      const rawX = item.baseX + item.driftOffsetX;
      const rawY = item.baseY + item.driftOffsetY + animY;

      // Rumus parallax inti: screen = (base - camera * parallaxFactor) * zoom
      obj.x = (rawX - camX * item.parallaxX) * zoom;
      obj.y = (rawY - camY * item.parallaxY) * zoom;
      obj.setScale(item.baseScaleX * zoom, item.baseScaleY * zoom);
      obj.setRotation(item.baseRotation + animRot);
    }
  }
}

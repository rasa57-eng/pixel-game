export interface ViewportSize {
  width: number;
  height: number;
  aspectRatio: number;
  isPortrait: boolean;
  recommendedBaseZoom: number;
}

/**
 * ResizeManager memantau ukuran kontainer via ResizeObserver dan menghitung
 * framing zoom yang adaptif tanpa membuat objek mengecil berlebihan di mobile.
 */
export class ResizeManager {
  private observer: ResizeObserver | null = null;
  private readonly designWidth: number;

  constructor(designWidth = 540) {
    this.designWidth = designWidth;
  }

  public computeViewport(width: number, height: number): ViewportSize {
    const safeW = Math.max(240, width);
    const safeH = Math.max(320, height);
    const isPortrait = safeH >= safeW;
    // Target mobile portrait menjadi referensi skala utama agar focal point tetap jelas
    const rawZoom = isPortrait
      ? safeW / this.designWidth
      : Math.max(0.85, Math.min(1.45, safeW / (this.designWidth * 1.45)));

    return {
      width: safeW,
      height: safeH,
      aspectRatio: safeW / safeH,
      isPortrait,
      recommendedBaseZoom: Number(rawZoom.toFixed(3)),
    };
  }

  public observe(element: HTMLElement, onResize: (vp: ViewportSize) => void): void {
    this.disconnect();
    const fire = (w: number, h: number) => onResize(this.computeViewport(w, h));
    fire(element.clientWidth, element.clientHeight);

    this.observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        fire(entry.contentRect.width, entry.contentRect.height);
      }
    });
    this.observer.observe(element);
  }

  public disconnect(): void {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
  }
}

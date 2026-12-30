import { useEffect, useRef, useState } from 'react';
import { CharacterManager } from '../engine/character/CharacterManager';
import type { CharacterId, InteractionPointConfig } from '../engine/character/types';
import interactionsData from '../data/scenes/meadow-interactions.json';

const INTERACTION_POINTS = interactionsData as unknown as InteractionPointConfig[];

const SPRITE_PATHS: Record<string, string> = {
  'cottage-main': '/assets/environment/cottage-main.webp',
  'glasshouse-main': '/assets/environment/glasshouse-main.webp',
  'bridge-wooden': '/assets/environment/bridge-wooden.webp',
  'stone-tower': '/assets/environment/stone-tower.webp',
  'mailbox-red': '/assets/environment/mailbox-red.webp',
  'streetlamp-victorian': '/assets/environment/streetlamp-victorian.webp',
  'story-board': '/assets/environment/story-board.webp',
  'gift-stack': '/assets/environment/gift-stack.webp',
  'tree-oak-a': '/assets/vegetation/tree-oak-a.webp',
  'tree-blossom': '/assets/vegetation/tree-blossom.webp',
  'sunflower-cluster': '/assets/vegetation/sunflower-cluster.webp',
  'hydrangea-bush': '/assets/vegetation/hydrangea-bush.webp',
  'grass-foreground-tile': '/assets/vegetation/grass-foreground-tile.webp',
  'soil-cutaway-tile': '/assets/underground/soil-cutaway-tile.webp',
  'roots-rocks-cluster': '/assets/underground/roots-rocks-cluster.webp',
  'chimney-smoke-puff': '/assets/effects/chimney-smoke-puff.webp',
  'petal-soft': '/assets/effects/petal-soft.webp',
  'bird-silhouette': '/assets/effects/bird-silhouette.webp',
  'cat-tabby-idle': '/assets/characters/cat-tabby-idle.webp',
  'npc-receptionist': '/assets/characters/npc-receptionist.webp',
  'man-melayu-idle': '/assets/characters/man-melayu-idle.webp',
  'man-melayu-greet': '/assets/characters/man-melayu-greet.webp',
  'man-melayu-walk-01': '/assets/characters/man-melayu-walk-01.webp',
  'man-melayu-walk-02': '/assets/characters/man-melayu-walk-02.webp',
  'man-melayu-walk-03': '/assets/characters/man-melayu-walk-03.webp',
  'man-melayu-walk-04': '/assets/characters/man-melayu-walk-04.webp',
  'woman-melayu-idle': '/assets/characters/woman-melayu-idle.webp',
  'woman-melayu-greet': '/assets/characters/woman-melayu-greet.webp',
  'woman-melayu-walk-01': '/assets/characters/woman-melayu-walk-01.webp',
  'woman-melayu-walk-02': '/assets/characters/woman-melayu-walk-02.webp',
  'woman-melayu-walk-03': '/assets/characters/woman-melayu-walk-03.webp',
  'woman-melayu-walk-04': '/assets/characters/woman-melayu-walk-04.webp',
};

const HOTSPOT_SECTION_MAP: Record<string, string> = {
  'story-board': 'sec-story',
  'cottage-door': 'sec-couple',
  'mailbox-rsvp': 'sec-rsvp',
  'receptionist-npc': 'sec-event',
  'glasshouse-gate': 'sec-gift',
};

export interface WeddingCanvasStageProps {
  guestName: string;
  onNavigateSection: (sectionId: string) => void;
}

export function WeddingCanvasStage({ guestName, onNavigateSection }: WeddingCanvasStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const managerRef = useRef<CharacterManager | null>(null);
  const [activeChar, setActiveChar] = useState<CharacterId>('male');
  const [nearPrompt, setNearPrompt] = useState<string | null>(null);
  const [nearId, setNearId] = useState<string | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const manager = new CharacterManager(INTERACTION_POINTS, {
      initialCharacter: 'male',
      onEvent: (evt) => {
        if (evt.type === 'switch') setActiveChar(evt.characterId);
      },
    });
    managerRef.current = manager;

    const textures = new Map<string, HTMLImageElement>();
    for (const [key, src] of Object.entries(SPRITE_PATHS)) {
      const img = new Image();
      img.onload = () => textures.set(key, img);
      img.src = src;
    }

    let vw = 800;
    let vh = 400;
    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const r = parent.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      vw = Math.round(r.width);
      vh = Math.round(r.height);
      canvas.width = vw * dpr;
      canvas.height = vh * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const drawSprite = (
      key: string,
      x: number,
      y: number,
      scale: number,
      ax: number,
      ay: number,
      flip = 1,
      alpha = 1
    ) => {
      const img = textures.get(key);
      if (!img) return;
      const w = img.width * scale;
      const h = img.height * scale;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      if (flip < 0) ctx.scale(-1, 1);
      ctx.drawImage(img, -w * ax, -h * ay, w, h);
      ctx.restore();
    };

    const onPointerDown = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const snap = manager.getSnapshot();
      const zoom = Math.min(1, Math.max(0.7, vw / 680));
      const worldX = (e.clientX - r.left - vw / 2) / zoom + snap.x;
      manager.walkToX(worldX);
    };
    canvas.addEventListener('pointerdown', onPointerDown);

    let lastTs = performance.now();
    let rafId = 0;
    let elapsed = 0;
    let lastNearKey = '';

    const frame = (ts: number) => {
      const dtMs = Math.min(50, Math.max(1, ts - lastTs));
      lastTs = ts;
      elapsed += dtMs / 1000;

      const snap = manager.update(dtMs);
      const nextNearKey = snap.nearbyInteraction?.id ?? '';
      if (nextNearKey !== lastNearKey) {
        lastNearKey = nextNearKey;
        setNearId(snap.nearbyInteraction?.id ?? null);
        setNearPrompt(snap.nearbyInteraction?.promptText ?? null);
      }

      const grad = ctx.createLinearGradient(0, 0, 0, vh);
      grad.addColorStop(0, '#b7d4ec');
      grad.addColorStop(0.55, '#eef0de');
      grad.addColorStop(0.84, '#f8eed3');
      grad.addColorStop(1, '#5e4635');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, vw, vh);

      const groundY = vh * 0.8;
      const zoom = Math.min(1, Math.max(0.7, vw / 680));
      const camX = snap.x;
      const wx = (x: number, p = 1) => (x - camX * p) * zoom + vw / 2;

      drawSprite('bird-silhouette', wx(380 + ((elapsed * 24) % 900) - 450, 0.2), groundY * 0.28, 0.45 * zoom, 0.5, 0.5, 1, 0.72);
      drawSprite('stone-tower', wx(940, 0.65), groundY - 36 * zoom, 0.52 * zoom, 0.5, 1);
      drawSprite('tree-oak-a', wx(175, 0.85), groundY - 10 * zoom, 0.62 * zoom, 0.5, 1);
      drawSprite('tree-blossom', wx(1020, 0.85), groundY - 10 * zoom, 0.66 * zoom, 0.5, 1);
      drawSprite('glasshouse-main', wx(830), groundY, 0.52 * zoom, 0.5, 1);
      drawSprite('cottage-main', wx(350), groundY, 0.58 * zoom, 0.5, 1);
      drawSprite('chimney-smoke-puff', wx(315), groundY - 210 * zoom + Math.sin(elapsed * 2) * 8, 0.34 * zoom, 0.5, 0.5, 1, 0.65);
      drawSprite('bridge-wooden', wx(595), groundY, 0.48 * zoom, 0.5, 1);
      drawSprite('story-board', wx(210), groundY, 0.38 * zoom, 0.5, 1);
      drawSprite('mailbox-red', wx(470), groundY, 0.36 * zoom, 0.5, 1);
      drawSprite('streetlamp-victorian', wx(740), groundY, 0.5 * zoom, 0.5, 1);
      drawSprite('npc-receptionist', wx(675), groundY, 0.42 * zoom, 0.5, 1);
      drawSprite('gift-stack', wx(795), groundY + 4 * zoom, 0.32 * zoom, 0.5, 1);
      drawSprite('cat-tabby-idle', wx(390), groundY + 3 * zoom, 0.24 * zoom, 0.5, 1);

      // Single active character grounded on groundY
      const flip = snap.facing === 'left' ? -1 : 1;
      drawSprite(snap.frameKey, wx(snap.x), groundY + 2 * zoom, 0.46 * zoom, 0.5, 1, flip, snap.alpha);

      // Foreground vegetation + soil cutaway tile
      drawSprite('hydrangea-bush', wx(120, 1.04), groundY + 12 * zoom, 0.42 * zoom, 0.5, 1);
      drawSprite('sunflower-cluster', wx(960, 1.04), groundY + 14 * zoom, 0.44 * zoom, 0.5, 1);

      const soil = textures.get('soil-cutaway-tile');
      if (soil) {
        const sh = Math.max(60, vh - groundY);
        const sw = (soil.width / soil.height) * sh;
        for (let tx = -((camX * zoom) % sw); tx < vw + sw; tx += sw) {
          ctx.drawImage(soil, tx, groundY, sw + 1, sh);
        }
      }
      drawSprite('roots-rocks-cluster', wx(600, 1.02), groundY + 10 * zoom, 0.48 * zoom, 0.5, 0);

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      manager.destroy();
      managerRef.current = null;
    };
  }, []);

  const handleInteract = () => {
    const pt = managerRef.current?.triggerInteract();
    if (pt) {
      const target = HOTSPOT_SECTION_MAP[pt.id];
      if (target) onNavigateSection(target);
    } else if (nearId && HOTSPOT_SECTION_MAP[nearId]) {
      onNavigateSection(HOTSPOT_SECTION_MAP[nearId]);
    } else {
      onNavigateSection('sec-couple');
    }
  };

  return (
    <div className="world-wrap">
      <canvas ref={canvasRef} className="world-canvas" aria-label="Dunia Interaktif Painted Game World" />
      <div className="stage-top">
        <span className="stage-pill">
          {activeChar === 'male' ? 'Pengantin Pria (Melayu)' : 'Pengantin Wanita (Melayu)'}
        </span>
        <span className="stage-pill">Tamu: {guestName}</span>
      </div>
      <div className="stage-controls" role="region" aria-label="Kontrol Karakter">
        <button className="mini-btn" type="button" onClick={() => managerRef.current?.switchPrevious()}>
          ◀
        </button>
        <button className="mini-btn accent" type="button" onClick={() => managerRef.current?.switchNext()}>
          ⇄ Ganti Karakter
        </button>
        <button className="mini-btn" type="button" onClick={() => managerRef.current?.switchNext()}>
          ▶
        </button>
        <button className="mini-btn" type="button" onClick={() => managerRef.current?.triggerGreeting()}>
          👋 Sapa
        </button>
        <button className="mini-btn rose" type="button" onClick={handleInteract}>
          ✦ {nearPrompt ?? 'Interaksi'}
        </button>
      </div>
    </div>
  );
}

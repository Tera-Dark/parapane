import { useEffect, useRef, type MutableRefObject } from 'react';
import type { ParticleFxId } from '../types/card';

interface ParticleFxOverlayProps {
  fx: ParticleFxId;
  exploded: boolean;
  tiltRef: MutableRefObject<{ currentRotX: number; currentRotY: number }>;
  widthRatio?: number;
  heightRatio?: number;
}

interface Particle {
  x0: number;
  y0: number;
  depth: number;
  speedY: number;
  swayAmp: number;
  swayPhase: number;
  radius: number;
  bright: number;
  twPhase: number;
  twFreq: number;
  alt: boolean;
  len: number;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildParticles(fx: ParticleFxId, w: number, h: number): Particle[] {
  if (fx === 'none') return [];
  const rand = mulberry32(fx === 'rain' ? 91 : fx === 'stars' ? 73 : fx === 'embers' ? 42 : 29);
  const count = fx === 'rain' ? 44 : 26;
  const list: Particle[] = [];

  for (let i = 0; i < count; i++) {
    const depth = 0.48 + rand() * 1.12;
    list.push({
      x0: (0.04 + rand() * 0.92) * w,
      y0: (0.04 + rand() * 0.92) * h,
      depth,
      speedY:
        fx === 'stars'
          ? 0
          : fx === 'rain'
          ? (1.7 + rand() * 1.4) * h * 0.35
          : (0.45 + rand() * 0.7) * h * 0.065,
      swayAmp: 8 + rand() * 18,
      swayPhase: rand() * Math.PI * 2,
      radius: fx === 'stars' ? 1.4 + rand() * 2.2 : 1.7 + rand() * 2.8,
      bright: 0.42 + rand() * 0.55,
      twPhase: rand() * Math.PI * 2,
      twFreq: 1 + Math.floor(rand() * 3),
      alt: rand() > 0.46,
      len: (16 + rand() * 26) * depth,
    });
  }
  return list;
}

/**
 * Real-time depth-parallax atmospheric FX layer ported from banana3-25d-parallax:
 * renders floating fairy motes, twinkling stars, warm embers, or slanted rain
 * inside the 3D acrylic volume, shifting smoothly with live card tilt angle.
 */
export function ParticleFxOverlay({
  fx,
  exploded,
  tiltRef,
  widthRatio = 64,
  heightRatio = 100,
}: ParticleFxOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || fx === 'none' || exploded) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const aspect = Math.max(0.35, Math.min(2.6, widthRatio / Math.max(1, heightRatio)));
    const H = aspect >= 1 ? Math.round(440 / Math.sqrt(aspect)) : 560;
    const W = Math.max(180, Math.round(H * aspect));
    canvas.width = W;
    canvas.height = H;

    const particles = buildParticles(fx, W, H);
    const start = performance.now();
    let rafId = 0;

    const wrap = (v: number, max: number) => ((v % max) + max) % max;

    const render = (now: number) => {
      const t = (now - start) * 0.001;
      const theta = t * 0.85;
      const camX = -tiltRef.current.currentRotY * 1.75;
      const camY = tiltRef.current.currentRotX * 1.75;

      ctx.clearRect(0, 0, W, H);

      if (fx === 'rain') {
        ctx.lineCap = 'round';
        for (const p of particles) {
          const sy = wrap(p.y0 + p.speedY * t - camY * p.depth, H);
          const sx = wrap(p.x0 + sy * -0.14 - camX * p.depth, W);
          const ex = sx + p.len * -0.14;
          const ey = sy + p.len;
          const alpha = p.bright * 0.55;
          ctx.strokeStyle = `rgba(186, 224, 255, ${alpha.toFixed(3)})`;
          ctx.lineWidth = p.depth < 1.1 ? 1.1 : 1.7;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(ex, ey);
          ctx.stroke();
        }
      } else {
        for (const p of particles) {
          const sx = wrap(p.x0 + p.swayAmp * Math.sin(theta + p.swayPhase) - camX * p.depth, W);
          const sy = wrap(p.y0 - p.speedY * t - camY * p.depth, H);
          const tw = 0.42 + 0.58 * Math.sin(p.twFreq * theta + p.twPhase);
          const edgeFade = p.speedY === 0 ? 1 : Math.min(sy / 65, (H - sy) / 65, 1);
          const v = p.bright * tw * Math.max(0, edgeFade);
          if (v < 0.04) continue;

          let core = '255, 255, 255';
          let halo = '120, 212, 255';
          if (fx === 'embers') {
            core = '255, 240, 200';
            halo = '255, 178, 72';
          } else if (fx === 'fairy_motes') {
            core = p.alt ? '224, 247, 255' : '255, 250, 222';
            halo = p.alt ? '86, 186, 255' : '255, 222, 128';
          } else if (fx === 'stars') {
            core = '255, 252, 236';
            halo = p.alt ? '255, 224, 130' : '168, 220, 255';
          }

          const glowR = p.radius * 3.4;
          const grad = ctx.createRadialGradient(sx, sy, 0.2, sx, sy, glowR);
          grad.addColorStop(0, `rgba(${core}, ${(v * 0.92).toFixed(3)})`);
          grad.addColorStop(0.4, `rgba(${halo}, ${(v * 0.44).toFixed(3)})`);
          grad.addColorStop(1, `rgba(${halo}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(sx, sy, glowR, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [fx, exploded, tiltRef, widthRatio, heightRatio]);

  if (fx === 'none' || exploded) return null;

  return (
    <canvas
      ref={canvasRef}
      data-testid="particle-fx-canvas"
      data-fx={fx}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full rounded-[var(--card-radius)]"
    />
  );
}

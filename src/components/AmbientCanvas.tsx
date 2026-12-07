import { useEffect, useRef } from 'react';

interface AmbientCanvasProps {
  theme: 'dark' | 'light';
}

/**
 * Renders an original two-layer architectural canvas surface:
 * 1. Fine brushed-paper / anodized-slate micro-grain tiled cleanly across the viewport.
 * 2. Five whisper-quiet topographic contour arcs that drift gently with vertical scroll.
 */
export function AmbientCanvas({ theme }: AmbientCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const tileSize = 144;
    const tile = document.createElement('canvas');
    tile.width = tileSize;
    tile.height = tileSize;
    const tCtx = tile.getContext('2d');

    if (tCtx) {
      const imgData = tCtx.createImageData(tileSize, tileSize);
      const data = imgData.data;
      let seed = 2026;
      const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };

      const isDark = theme === 'dark';
      for (let i = 0; i < data.length; i += 4) {
        const v = rand();
        if (v > 0.56) {
          const tone = isDark ? 236 : 22;
          data[i] = tone;
          data[i + 1] = tone;
          data[i + 2] = tone;
          data[i + 3] = isDark ? Math.floor((v - 0.56) * 24) : Math.floor((v - 0.56) * 18);
        } else {
          data[i + 3] = 0;
        }
      }
      tCtx.putImageData(imgData, 0, 0);
    }

    const pattern = ctx.createPattern(tile, 'repeat');
    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // 1. Tactile micro-grain across entire viewport
      if (pattern) {
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, width, height);
      }

      // 2. Five subtle architectural topographic contour arcs
      const isDark = theme === 'dark';
      const scrollY = prefersReducedMotion ? 0 : window.scrollY;
      const drift = scrollY * 0.04;

      ctx.lineWidth = 1;
      ctx.strokeStyle = isDark ? 'rgba(236, 236, 238, 0.042)' : 'rgba(17, 17, 19, 0.055)';

      const bands = [0.18, 0.34, 0.52, 0.71, 0.88];
      bands.forEach((ratio, idx) => {
        const baseY = height * ratio + ((idx % 2 === 0 ? -1 : 1) * (drift % 180) * 0.45);
        const amp = 42 + idx * 16;
        const phase = idx * 0.85 + drift * 0.002;

        ctx.beginPath();
        ctx.moveTo(-40, baseY + Math.sin(phase) * amp * 0.5);
        ctx.bezierCurveTo(
          width * 0.28,
          baseY - amp * Math.cos(phase * 0.7),
          width * 0.68,
          baseY + amp * Math.sin(phase * 0.9),
          width + 40,
          baseY - Math.cos(phase + 1.1) * amp * 0.4
        );
        ctx.stroke();
      });
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      draw();
    };

    const onScroll = () => {
      if (prefersReducedMotion || rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        draw();
      });
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [theme]);

  return <canvas ref={canvasRef} className="ambient-canvas" aria-hidden="true" />;
}

import React, { useEffect, useRef } from 'react';

/**
 * Lightweight GPU-friendly 3D perspective wireframe & telemetry horizon canvas.
 * Fills the hero backdrop seamlessly without boxy containers or mobile clipping,
 * and pauses rendering automatically when scrolled out of view to keep scroll smooth.
 */
export const VyoraSpatialBackdrop: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let isVisible = true;
    let width = 0;
    let height = 0;
    let pointerX = 0;
    let pointerY = 0;
    let targetX = 0;
    let targetY = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      targetX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      targetY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.01 },
    );
    observer.observe(canvas);

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    // Precompute vertices of an architectural 3D wireframe polyhedron + orbital rings
    const phi = (1 + Math.sqrt(5)) / 2;
    const rawVerts: Array<[number, number, number]> = [
      [-1, phi, 0],
      [1, phi, 0],
      [-1, -phi, 0],
      [1, -phi, 0],
      [0, -1, phi],
      [0, 1, phi],
      [0, -1, -phi],
      [0, 1, -phi],
      [phi, 0, -1],
      [phi, 0, 1],
      [-phi, 0, -1],
      [-phi, 0, 1],
    ].map(([x, y, z]) => {
      const len = Math.hypot(x, y, z);
      return [x / len, y / len, z / len];
    });

    const edges: Array<[number, number]> = [];
    for (let i = 0; i < rawVerts.length; i++) {
      for (let j = i + 1; j < rawVerts.length; j++) {
        const d = Math.hypot(
          rawVerts[i][0] - rawVerts[j][0],
          rawVerts[i][1] - rawVerts[j][1],
          rawVerts[i][2] - rawVerts[j][2],
        );
        if (d < 1.15) edges.push([i, j]);
      }
    }

    const start = performance.now();

    const drawFrame = (now: number) => {
      if (isVisible) {
        const t = reducedMotion ? 0.4 : (now - start) * 0.00035;
        pointerX += (targetX - pointerX) * 0.06;
        pointerY += (targetY - pointerY) * 0.06;

        ctx.clearRect(0, 0, width, height);

        const isDesktop = width >= 1024;
        const cx = isDesktop ? width * 0.74 : width * 0.5;
        const cy = isDesktop ? height * 0.5 : height * 0.44;
        const radius = Math.min(width, height) * (isDesktop ? 0.27 : 0.34);

        // Ambient radial CAD glow
        const grad = ctx.createRadialGradient(cx, cy, radius * 0.1, cx, cy, radius * 2.1);
        grad.addColorStop(0, 'rgba(197, 255, 61, 0.10)');
        grad.addColorStop(0.45, 'rgba(197, 255, 61, 0.025)');
        grad.addColorStop(1, 'rgba(6, 6, 7, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        // Subtle CAD coordinate rings
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.lineWidth = 1;
        [radius * 1.15, radius * 1.55].forEach((r) => {
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();
        });

        // Crosshair axes through center
        ctx.strokeStyle = 'rgba(197, 255, 61, 0.09)';
        ctx.beginPath();
        ctx.moveTo(cx - radius * 1.75, cy);
        ctx.lineTo(cx + radius * 1.75, cy);
        ctx.moveTo(cx, cy - radius * 1.5);
        ctx.lineTo(cx, cy + radius * 1.5);
        ctx.stroke();

        // Rotate and project 3D geodesic structure
        const rotY = t + pointerX * 0.45;
        const rotX = t * 0.65 - pointerY * 0.35;
        const cosY = Math.cos(rotY);
        const sinY = Math.sin(rotY);
        const cosX = Math.cos(rotX);
        const sinX = Math.sin(rotX);

        const projected = rawVerts.map(([vx, vy, vz]) => {
          const x1 = vx * cosY - vz * sinY;
          const z1 = vx * sinY + vz * cosY;
          const y2 = vy * cosX - z1 * sinX;
          const z2 = vy * sinX + z1 * cosX;
          const persp = 3.2 / (3.2 - z2);
          return {
            x: cx + x1 * radius * persp,
            y: cy + y2 * radius * persp,
            z: z2,
          };
        });

        edges.forEach(([i, j]) => {
          const a = projected[i];
          const b = projected[j];
          const depthAlpha = Math.max(0.12, Math.min(0.68, 0.36 + (a.z + b.z) * 0.16));
          ctx.strokeStyle = `rgba(197, 255, 61, ${depthAlpha.toFixed(2)})`;
          ctx.lineWidth = 1.15;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        });

        projected.forEach((pt) => {
          const alpha = Math.max(0.2, Math.min(0.95, 0.5 + pt.z * 0.35));
          ctx.fillStyle = `rgba(242, 242, 237, ${alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.z > 0 ? 2.4 : 1.5, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    if (reducedMotion) {
      drawFrame(start);
    } else {
      rafId = requestAnimationFrame(drawFrame);
    }

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
};

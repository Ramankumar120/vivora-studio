import React, { useEffect, useRef } from 'react';

/**
 * Full-viewport 3D spatial wireframe & orbital coordinate engine.
 * Designed for Screenagers-inspired spatial depth without container clipping or scroll drag.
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

    // Outer icosahedron shell
    const phi = (1 + Math.sqrt(5)) / 2;
    const outerVerts: Array<[number, number, number]> = [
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

    const outerEdges: Array<[number, number]> = [];
    for (let i = 0; i < outerVerts.length; i++) {
      for (let j = i + 1; j < outerVerts.length; j++) {
        const d = Math.hypot(
          outerVerts[i][0] - outerVerts[j][0],
          outerVerts[i][1] - outerVerts[j][1],
          outerVerts[i][2] - outerVerts[j][2],
        );
        if (d < 1.15) outerEdges.push([i, j]);
      }
    }

    // Inner rotated octahedron core (represents VYORA crystal)
    const innerVerts: Array<[number, number, number]> = [
      [0.52, 0, 0],
      [-0.52, 0, 0],
      [0, 0.65, 0],
      [0, -0.65, 0],
      [0, 0, 0.52],
      [0, 0, -0.52],
    ];
    const innerEdges: Array<[number, number]> = [
      [0, 2], [0, 3], [0, 4], [0, 5],
      [1, 2], [1, 3], [1, 4], [1, 5],
      [2, 4], [4, 3], [3, 5], [5, 2],
    ];

    const start = performance.now();

    const projectVerts = (
      verts: Array<[number, number, number]>,
      cx: number,
      cy: number,
      radius: number,
      rotX: number,
      rotY: number,
    ) => {
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      return verts.map(([vx, vy, vz]) => {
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
    };

    const drawFrame = (now: number) => {
      if (isVisible) {
        const t = reducedMotion ? 0.5 : (now - start) * 0.00042;
        pointerX += (targetX - pointerX) * 0.07;
        pointerY += (targetY - pointerY) * 0.07;

        ctx.clearRect(0, 0, width, height);

        const isDesktop = width >= 1024;
        const cx = isDesktop ? width * 0.74 : width * 0.5;
        const cy = isDesktop ? height * 0.48 : height * 0.42;
        const radius = Math.min(width, height) * (isDesktop ? 0.29 : 0.34);

        // Ambient glow behind sculpture
        const grad = ctx.createRadialGradient(cx, cy, radius * 0.08, cx, cy, radius * 2.2);
        grad.addColorStop(0, 'rgba(197, 255, 61, 0.13)');
        grad.addColorStop(0.45, 'rgba(197, 255, 61, 0.03)');
        grad.addColorStop(1, 'rgba(6, 6, 7, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        // Tilted orbital ellipse rings
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * 0.25 + pointerX * 0.12);
        ctx.strokeStyle = 'rgba(197, 255, 61, 0.16)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(0, 0, radius * 1.48, radius * 0.48, Math.PI / 7, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(242, 242, 237, 0.10)';
        ctx.beginPath();
        ctx.ellipse(0, 0, radius * 1.72, radius * 0.62, -Math.PI / 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Crosshair axes + degree ticks
        ctx.strokeStyle = 'rgba(197, 255, 61, 0.08)';
        ctx.beginPath();
        ctx.moveTo(cx - radius * 1.9, cy);
        ctx.lineTo(cx + radius * 1.9, cy);
        ctx.moveTo(cx, cy - radius * 1.65);
        ctx.lineTo(cx, cy + radius * 1.65);
        ctx.stroke();

        // Outer shell wireframe
        const outerProj = projectVerts(
          outerVerts,
          cx,
          cy,
          radius,
          t * 0.6 - pointerY * 0.38,
          t + pointerX * 0.55,
        );

        outerEdges.forEach(([i, j]) => {
          const a = outerProj[i];
          const b = outerProj[j];
          const alpha = Math.max(0.14, Math.min(0.7, 0.35 + (a.z + b.z) * 0.18));
          ctx.strokeStyle = `rgba(197, 255, 61, ${alpha.toFixed(2)})`;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        });

        outerProj.forEach((pt) => {
          const alpha = Math.max(0.25, Math.min(0.95, 0.55 + pt.z * 0.35));
          ctx.fillStyle = `rgba(242, 242, 237, ${alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.z > 0 ? 2.6 : 1.5, 0, Math.PI * 2);
          ctx.fill();
        });

        // Counter-rotating inner crystal core
        const innerProj = projectVerts(
          innerVerts,
          cx,
          cy,
          radius,
          -t * 0.9 + pointerY * 0.5,
          -t * 1.2 - pointerX * 0.6,
        );
        innerEdges.forEach(([i, j]) => {
          const a = innerProj[i];
          const b = innerProj[j];
          ctx.strokeStyle = 'rgba(242, 242, 237, 0.52)';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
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
      className="pointer-events-none absolute inset-0 h-full w-full opacity-55 sm:opacity-80 lg:opacity-95"
    />
  );
};

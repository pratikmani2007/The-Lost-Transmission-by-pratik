import {useEffect, useRef} from 'react';

interface Firefly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  baseAlpha: number;
  phase: number;
  pulseSpeed: number;
  driftSeed: number;
  followStrength: number;
}

interface FirefliesCanvasProps {
  intense?: boolean;
}

/**
 * Interactive atmospheric glowing red fireflies rendered on a lightweight Canvas 2D layer.
 * - Organic autonomous drift
 * - Smooth interpolation gently following desktop cursor or mobile touch/pointer
 * - Reduced particle budget on mobile / lower-power devices
 * - Respects prefers-reduced-motion and pauses when tab is hidden
 */
export function FirefliesCanvas({intense = false}: FirefliesCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const intenseRef = useRef(intense);
  intenseRef.current = intense;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = reducedMotionQuery.matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const pointer = {
      x: width * 0.5,
      y: height * 0.45,
      active: false,
      lastMoveAt: 0,
    };

    const computeParticleCount = () => {
      const cores = navigator.hardwareConcurrency ?? 4;
      const isNarrow = width < 640;
      if (reducedMotion) return isNarrow ? 7 : 11;
      if (isNarrow) return cores <= 4 ? 11 : 15;
      return cores <= 4 ? 16 : 24;
    };

    let fireflies: Firefly[] = [];

    const createFirefly = (w: number, h: number): Firefly => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      radius: 1.3 + Math.random() * 1.9,
      baseAlpha: 0.32 + Math.random() * 0.46,
      phase: Math.random() * Math.PI * 2,
      pulseSpeed: 0.012 + Math.random() * 0.02,
      driftSeed: Math.random() * 1000,
      followStrength: 0.008 + Math.random() * 0.014,
    });

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = computeParticleCount();
      if (fireflies.length === 0) {
        fireflies = Array.from({length: targetCount}, () => createFirefly(width, height));
      } else if (fireflies.length > targetCount) {
        fireflies = fireflies.slice(0, targetCount);
      } else {
        while (fireflies.length < targetCount) {
          fireflies.push(createFirefly(width, height));
        }
      }
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (const f of fireflies) {
        const glowRadius = f.radius * 5.2;
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, glowRadius);
        grad.addColorStop(0, `rgba(248, 113, 113, ${f.baseAlpha * 0.9})`);
        grad.addColorStop(0.35, `rgba(220, 38, 38, ${f.baseAlpha * 0.4})`);
        grad.addColorStop(1, 'rgba(185, 28, 28, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(f.x, f.y, glowRadius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    resize();

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      pointer.lastMoveAt = performance.now();
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('resize', resize, {passive: true});
    window.addEventListener('pointermove', onPointerMove, {passive: true});
    window.addEventListener('pointerdown', onPointerMove, {passive: true});
    window.addEventListener('pointerleave', onPointerLeave, {passive: true});

    let rafId = 0;
    let isHidden = document.hidden;

    const step = (now: number) => {
      if (isHidden) return;
      if (reducedMotion) {
        drawStatic();
        return;
      }

      ctx.clearRect(0, 0, width, height);

      // Fade out pointer pull gently after 4.5s of inactivity
      const pointerRecent = pointer.active && now - pointer.lastMoveAt < 4500;
      const t = now * 0.00055;
      const chaosBoost = intenseRef.current ? 1.85 : 1;

      for (const f of fireflies) {
        f.phase += f.pulseSpeed * chaosBoost;

        // Gentle organic wander using smooth trigonometry
        const wanderX = Math.cos(t * 1.1 + f.driftSeed) * 0.022 * chaosBoost;
        const wanderY = Math.sin(t * 0.85 + f.driftSeed * 1.3) * 0.022 * chaosBoost;
        f.vx += wanderX;
        f.vy += wanderY;

        // Smooth attraction toward cursor/touch without teleporting or clumping on exact pixel
        if (pointerRecent) {
          const dx = pointer.x - f.x;
          const dy = pointer.y - f.y;
          const distSq = dx * dx + dy * dy;
          const maxPullDist = Math.min(width, 520);
          if (distSq > 900 && distSq < maxPullDist * maxPullDist) {
            const dist = Math.sqrt(distSq);
            const falloff = 1 - dist / maxPullDist;
            f.vx += (dx / dist) * f.followStrength * falloff * 1.45;
            f.vy += (dy / dist) * f.followStrength * falloff * 1.45;
          }
        }

        // Smooth damping and max velocity cap
        f.vx *= 0.965;
        f.vy *= 0.965;
        const maxSpeed = intenseRef.current ? 1.9 : 0.95;
        const speed = Math.hypot(f.vx, f.vy);
        if (speed > maxSpeed) {
          f.vx = (f.vx / speed) * maxSpeed;
          f.vy = (f.vy / speed) * maxSpeed;
        }

        f.x += f.vx;
        f.y += f.vy;

        // Soft wrap around edges
        const pad = 24;
        if (f.x < -pad) f.x = width + pad;
        if (f.x > width + pad) f.x = -pad;
        if (f.y < -pad) f.y = height + pad;
        if (f.y > height + pad) f.y = -pad;

        const pulse = 0.55 + 0.45 * Math.sin(f.phase);
        const alpha = Math.min(0.95, f.baseAlpha * pulse * (intenseRef.current ? 1.25 : 1));
        const glowRadius = f.radius * (intenseRef.current ? 6.4 : 5.2);

        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, glowRadius);
        grad.addColorStop(0, `rgba(254, 202, 202, ${alpha})`);
        grad.addColorStop(0.28, `rgba(220, 38, 38, ${alpha * 0.72})`);
        grad.addColorStop(1, 'rgba(127, 29, 29, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(f.x, f.y, glowRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(step);
    };

    const startLoop = () => {
      window.cancelAnimationFrame(rafId);
      if (reducedMotion) {
        drawStatic();
      } else if (!isHidden) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    const onVisibilityChange = () => {
      isHidden = document.hidden;
      if (isHidden) {
        window.cancelAnimationFrame(rafId);
      } else {
        startLoop();
      }
    };

    const onReducedMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      resize();
      startLoop();
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    reducedMotionQuery.addEventListener('change', onReducedMotionChange);
    startLoop();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      reducedMotionQuery.removeEventListener('change', onReducedMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-10 pointer-events-none"
    />
  );
}

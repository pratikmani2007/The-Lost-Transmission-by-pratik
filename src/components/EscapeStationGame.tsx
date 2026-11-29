import {RotateCcw, Play} from 'lucide-react';
import {useCallback, useEffect, useRef, useState} from 'react';
import type {TranslationBundle} from '../i18n/translations';
import type {GameState} from '../types';
import {loadBestScore, saveBestScore} from '../utils/storage';

type ObstacleKind = 'antenna' | 'radio_stack' | 'spark' | 'pylon' | 'equipment';

interface Obstacle {
  x: number;
  width: number;
  height: number;
  kind: ObstacleKind;
  phase: number;
}

interface EmberParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
}

interface EscapeStationGameProps {
  copy: TranslationBundle['game'];
  onUnlockAudio: () => void;
  onPlayJump: () => void;
  onPlayCollision: () => void;
}

const OBSTACLE_SPECS: Record<ObstacleKind, {w: number; h: number}> = {
  antenna: {w: 34, h: 36},
  radio_stack: {w: 28, h: 32},
  spark: {w: 24, h: 28},
  pylon: {w: 22, h: 42},
  equipment: {w: 36, h: 26},
};

const OBSTACLE_KINDS: ObstacleKind[] = [
  'antenna',
  'radio_stack',
  'spark',
  'pylon',
  'equipment',
];

const GROUND_OFFSET = 38;
const CREATURE_SIZE = 28;
const GRAVITY = 1780;
const JUMP_VELOCITY = -625;

/**
 * Hidden endless-running mini-game ("ESCAPE THE STATION") integrated directly
 * into the lower ridge of the 404 experience.
 *
 * - Starts strictly IDLE with a tiny glowing pixel-art lost-signal creature
 * - Activates only upon intentional click/tap
 * - Desktop: Spacebar jumps ONLY while active (never hijacks scrolling when idle)
 * - Mobile: Tap inside game area jumps immediately without double-triggering
 * - Adaptive logical canvas dimensions for crisp portrait & desktop play
 * - Auto-pauses when browser tab becomes hidden
 */
export function EscapeStationGame({
  copy,
  onUnlockAudio,
  onPlayJump,
  onPlayCollision,
}: EscapeStationGameProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [gameState, setGameState] = useState<GameState>('IDLE');
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState<number>(() => loadBestScore());
  const [isNewBest, setIsNewBest] = useState(false);

  const stateRef = useRef<GameState>('IDLE');
  const bestScoreRef = useRef<number>(bestScore);
  const lastScoreDisplayRef = useRef<number>(0);

  // Mutable simulation state held inside ref for smooth 60fps rAF without React re-renders
  const simRef = useRef({
    logicalW: 600,
    logicalH: 220,
    playerX: 64,
    playerY: 0,
    playerVy: 0,
    isGrounded: true,
    jumpBufferMs: 0,
    runFrameTimer: 0,
    runFrame: 0,
    idleTimer: 0,
    deathTimer: 0,
    speed: 245,
    distance: 0,
    groundScroll: 0,
    ridgeScroll: 0,
    nextSpawnDist: 300,
    lastKind: '' as ObstacleKind | '',
    obstacles: [] as Obstacle[],
    embers: [] as EmberParticle[],
  });

  const setSyncedState = useCallback((next: GameState) => {
    stateRef.current = next;
    setGameState(next);
  }, []);

  const resetSimulation = useCallback(() => {
    const sim = simRef.current;
    const groundY = sim.logicalH - GROUND_OFFSET;
    sim.playerY = groundY - CREATURE_SIZE;
    sim.playerVy = 0;
    sim.isGrounded = true;
    sim.jumpBufferMs = 0;
    sim.runFrameTimer = 0;
    sim.runFrame = 0;
    sim.deathTimer = 0;
    sim.speed = sim.logicalW < 460 ? 225 : 265;
    sim.distance = 0;
    sim.obstacles = [];
    sim.embers = [];
    sim.nextSpawnDist = Math.max(240, sim.logicalW * 0.55);
    sim.lastKind = '';
    lastScoreDisplayRef.current = 0;
    setScore(0);
    setIsNewBest(false);
  }, []);

  const triggerJump = useCallback(() => {
    const sim = simRef.current;
    if (sim.isGrounded) {
      sim.playerVy = JUMP_VELOCITY;
      sim.isGrounded = false;
      sim.jumpBufferMs = 0;
      onPlayJump();
      // Small crimson spark puff on takeoff
      for (let i = 0; i < 6; i++) {
        sim.embers.push({
          x: sim.playerX + CREATURE_SIZE * 0.45,
          y: sim.playerY + CREATURE_SIZE,
          vx: -40 - Math.random() * 80,
          vy: -20 - Math.random() * 60,
          life: 0,
          maxLife: 0.28 + Math.random() * 0.18,
          size: 2 + Math.random() * 2,
        });
      }
    } else {
      // Short 90ms landing input buffer so slightly early taps feel crisp, never double-jumps
      sim.jumpBufferMs = 90;
    }
  }, [onPlayJump]);

  const startGame = useCallback(() => {
    onUnlockAudio();
    resetSimulation();
    setSyncedState('PLAYING');
  }, [onUnlockAudio, resetSimulation, setSyncedState]);

  const resumeGame = useCallback(() => {
    if (stateRef.current === 'PAUSED') {
      setSyncedState('PLAYING');
    }
  }, [setSyncedState]);

  const handleCanvasPointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (!e.isPrimary) return;
      if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;

      if (stateRef.current === 'IDLE') {
        startGame();
        return;
      }
      if (stateRef.current === 'PAUSED') {
        resumeGame();
        return;
      }
      if (stateRef.current === 'PLAYING') {
        e.preventDefault();
        triggerJump();
      }
    },
    [startGame, resumeGame, triggerJump],
  );

  // Desktop Spacebar control — ONLY captured while game is PLAYING or PAUSED
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space' && e.key !== ' ') return;
      const current = stateRef.current;
      if (current === 'PLAYING') {
        e.preventDefault();
        if (!e.repeat) {
          triggerJump();
        }
      } else if (current === 'PAUSED') {
        e.preventDefault();
        resumeGame();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triggerJump, resumeGame]);

  // Pause automatically when browser tab becomes hidden
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden && stateRef.current === 'PLAYING') {
        setSyncedState('PAUSED');
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [setSyncedState]);

  // Responsive canvas sizing & main animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const updateCanvasMetrics = () => {
      const rect = container.getBoundingClientRect();
      const cssWidth = Math.max(280, Math.floor(rect.width));
      const isNarrow = cssWidth < 480;
      const logicalW = isNarrow ? 380 : 660;
      const logicalH = isNarrow ? 210 : 230;
      const cssHeight = Math.round((cssWidth / logicalW) * logicalH);
      const clampedHeight = Math.max(175, Math.min(270, cssHeight));

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(logicalW * dpr);
      canvas.height = Math.floor(logicalH * dpr);
      canvas.style.width = `${cssWidth}px`;
      canvas.style.height = `${clampedHeight}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;

      const sim = simRef.current;
      sim.logicalW = logicalW;
      sim.logicalH = logicalH;
      sim.playerX = isNarrow ? 46 : 74;
      const groundY = logicalH - GROUND_OFFSET;
      if (sim.isGrounded || stateRef.current === 'IDLE') {
        sim.playerY = groundY - CREATURE_SIZE;
      }
    };

    updateCanvasMetrics();

    const ro = new ResizeObserver(() => {
      updateCanvasMetrics();
    });
    ro.observe(container);

    // Draw custom glowing pixel-art Lost Signal Creature (NOT a dinosaur, NOT a human)
    const drawCreature = (
      x: number,
      y: number,
      state: GameState,
      runFrame: number,
      idlePhase: number,
      deathProgress: number,
    ) => {
      const px = Math.round(x);
      const bob = state === 'IDLE' ? Math.round(Math.sin(idlePhase * 3.2) * 2) : 0;
      const py = Math.round(y + bob);
      const unit = 2.5; // 11x11 pixel sprite ~ 27.5px

      ctx.save();

      // Soft supernatural crimson-amber aura behind creature
      const auraAlpha = state === 'GAME_OVER' ? Math.max(0.08, 0.45 * (1 - deathProgress)) : 0.42;
      const cx = px + CREATURE_SIZE * 0.5;
      const cy = py + CREATURE_SIZE * 0.5;
      const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 26);
      grad.addColorStop(0, `rgba(248, 113, 113, ${auraAlpha})`);
      grad.addColorStop(0.5, `rgba(185, 28, 28, ${auraAlpha * 0.45})`);
      grad.addColorStop(1, 'rgba(185, 28, 28, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, 26, 0, Math.PI * 2);
      ctx.fill();

      // 11-wide pixel art grid:
      // 'R' = crimson body, 'L' = luminous rose highlight, 'E' = glowing white-amber eye, 'A' = antenna tip
      let sprite: string[];
      if (state === 'GAME_OVER') {
        // Glitching / dissolving signal silhouette
        sprite = [
          '....A......',
          '......R....',
          '..R.L.R..R.',
          '.R.E..E.R..',
          '..R.RRR....',
          '.R..L.R..R.',
          '...R...R...',
          '.R.......R.',
          '...........',
        ];
      } else if (!simRef.current.isGrounded && state === 'PLAYING') {
        // Airborne stretched signal-wisp frame
        sprite = [
          '.....A.....',
          '.....R.....',
          '...RLLLR...',
          '..RLRLRLR..',
          '..RLELER...',
          '..RRRRRRR..',
          '...RRRRR...',
          '..R..R..R..',
          '.R.......R.',
        ];
      } else if (state === 'PLAYING' && runFrame === 1) {
        // Running stride frame B
        sprite = [
          '.....A.....',
          '....R......',
          '...RLLLR...',
          '..RLRLRLR..',
          '..RLELER...',
          '..RRRRRRR..',
          '...RRRRR...',
          '....R..RR..',
          '...R.....R.',
        ];
      } else if (state === 'PLAYING') {
        // Running stride frame A
        sprite = [
          '.....A.....',
          '.....R.....',
          '...RLLLR...',
          '..RLRLRLR..',
          '..RLELER...',
          '..RRRRRRR..',
          '...RRRRR...',
          '..RR..R....',
          '.R.....R...',
        ];
      } else {
        // Idle gentle glowing wisp frame
        sprite = [
          '.....A.....',
          '.....R.....',
          '...RLLLR...',
          '..RLRLRLR..',
          '..RLELER...',
          '..RRRRRRR..',
          '...RRRRR...',
          '...R...R...',
          '...R...R...',
        ];
      }

      const palette: Record<string, string> = {
        A: '#fef08a',
        L: '#fca5a5',
        R: '#dc2626',
        E: '#ffffff',
      };

      for (let row = 0; row < sprite.length; row++) {
        const line = sprite[row];
        for (let col = 0; col < line.length; col++) {
          const ch = line[col];
          const color = palette[ch];
          if (!color) continue;
          const jitterX =
            state === 'GAME_OVER' ? Math.sin(row * 4 + deathProgress * 12) * deathProgress * 4 : 0;
          ctx.fillStyle = color;
          ctx.fillRect(
            Math.round(px + col * unit + jitterX),
            Math.round(py + row * unit + 2),
            Math.ceil(unit),
            Math.ceil(unit),
          );
        }
      }

      ctx.restore();
    };

    const drawObstacle = (ob: Obstacle, groundY: number, timeSec: number) => {
      const x = Math.round(ob.x);
      const y = Math.round(groundY - ob.height);
      const w = ob.width;
      const h = ob.height;

      ctx.save();

      if (ob.kind === 'antenna') {
        // Fallen rusted transmission antenna truss
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + 2, groundY);
        ctx.lineTo(x + w - 4, y + 4);
        ctx.moveTo(x + 12, groundY);
        ctx.lineTo(x + w - 1, y + 12);
        ctx.moveTo(x + 6, groundY - 8);
        ctx.lineTo(x + 20, groundY - 14);
        ctx.moveTo(x + 14, groundY - 18);
        ctx.lineTo(x + 26, groundY - 22);
        ctx.stroke();

        // Faint crimson tip bulb
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(x + w - 6, y + 2, 4, 4);
      } else if (ob.kind === 'radio_stack') {
        // Broken stacked shortwave radio equipment
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(x, y + 10, w, h - 10);
        ctx.fillStyle = '#334155';
        ctx.fillRect(x + 3, y, w - 6, 12);
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 10.5, w - 1, h - 11);
        // Dim vintage dial glow
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(x + 5, y + 15, w - 10, 5);
        ctx.fillStyle = '#fca5a5';
        ctx.fillRect(x + 9, y + 16, 4, 3);
      } else if (ob.kind === 'spark') {
        // Grounded conduit emitting crackling electrical sparks
        ctx.fillStyle = '#334155';
        ctx.fillRect(x + 6, groundY - 10, w - 12, 10);
        const flicker = Math.sin(timeSec * 14 + ob.phase) > 0;
        ctx.strokeStyle = flicker ? '#fbbf24' : '#ef4444';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + w * 0.5, groundY - 10);
        ctx.lineTo(x + w * 0.25, y + 10);
        ctx.lineTo(x + w * 0.65, y + 5);
        ctx.lineTo(x + w * 0.4, y);
        ctx.stroke();

        ctx.fillStyle = 'rgba(251, 191, 36, 0.28)';
        ctx.beginPath();
        ctx.arc(x + w * 0.5, y + 9, 9, 0, Math.PI * 2);
        ctx.fill();
      } else if (ob.kind === 'pylon') {
        // Damaged jagged steel girder
        ctx.fillStyle = '#293548';
        ctx.beginPath();
        ctx.moveTo(x + 2, groundY);
        ctx.lineTo(x + 7, y + 2);
        ctx.lineTo(x + 14, y + 11);
        ctx.lineTo(x + w - 2, groundY);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        // Exposed rebar warning edge
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(x + 6, y + 1, 3, 5);
      } else {
        // Abandoned cable spool & station equipment pile
        ctx.fillStyle = '#1f2937';
        ctx.fillRect(x, groundY - 16, 18, 16);
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 0.5, groundY - 15.5, 17, 15);
        // Cable drum
        ctx.beginPath();
        ctx.arc(x + 24, groundY - 12, 11, 0, Math.PI * 2);
        ctx.fillStyle = '#334155';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x + 24, groundY - 12, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#991b1b';
        ctx.fill();
      }

      ctx.restore();
    };

    const renderScene = (timeSec: number) => {
      const sim = simRef.current;
      const w = sim.logicalW;
      const h = sim.logicalH;
      const groundY = h - GROUND_OFFSET;

      // Sky gradient matching abandoned station midnight navy
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#060a14');
      sky.addColorStop(0.65, '#0b1222');
      sky.addColorStop(1, '#05070d');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Distant parallax broken towers & desolate hills
      ctx.fillStyle = '#0e1629';
      const hillSpan = 220;
      const hillOffset = -(sim.ridgeScroll % hillSpan);
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      for (let gx = hillOffset - hillSpan; gx <= w + hillSpan; gx += hillSpan) {
        ctx.quadraticCurveTo(gx + hillSpan * 0.5, groundY - 34, gx + hillSpan, groundY - 8);
      }
      ctx.lineTo(w, groundY);
      ctx.closePath();
      ctx.fill();

      // Distant broken tower silhouettes
      const towerSpacing = 310;
      const towerOffset = -(sim.ridgeScroll * 0.7 % towerSpacing);
      ctx.strokeStyle = 'rgba(71, 85, 105, 0.35)';
      ctx.lineWidth = 1.5;
      for (let tx = towerOffset + 90; tx < w + 80; tx += towerSpacing) {
        ctx.beginPath();
        ctx.moveTo(tx - 10, groundY - 6);
        ctx.lineTo(tx, groundY - 64);
        ctx.lineTo(tx + 9, groundY - 6);
        ctx.moveTo(tx - 6, groundY - 26);
        ctx.lineTo(tx + 6, groundY - 26);
        ctx.moveTo(tx - 3, groundY - 44);
        ctx.lineTo(tx + 3, groundY - 44);
        ctx.stroke();

        // Faint distant tower red light
        ctx.fillStyle = 'rgba(220, 38, 38, 0.55)';
        ctx.fillRect(tx - 1, groundY - 66, 2.5, 2.5);
      }

      // Subtle rolling mist band above ground
      const mist = ctx.createLinearGradient(0, groundY - 28, 0, groundY + 6);
      mist.addColorStop(0, 'rgba(30, 41, 59, 0)');
      mist.addColorStop(1, 'rgba(30, 41, 59, 0.35)');
      ctx.fillStyle = mist;
      ctx.fillRect(0, groundY - 28, w, 34);

      // Ground ridge surface
      ctx.fillStyle = '#070a12';
      ctx.fillRect(0, groundY, w, GROUND_OFFSET);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, groundY + 0.5);
      ctx.lineTo(w, groundY + 0.5);
      ctx.stroke();

      // Scrolling gravel / ridge dashes
      ctx.fillStyle = 'rgba(100, 116, 139, 0.35)';
      const dashSpacing = 44;
      const dashOffset = -(sim.groundScroll % dashSpacing);
      for (let dx = dashOffset; dx < w; dx += dashSpacing) {
        ctx.fillRect(Math.round(dx), groundY + 10, 12, 2);
        ctx.fillRect(Math.round(dx + 22), groundY + 20, 7, 1.5);
      }

      // Obstacles
      for (const ob of sim.obstacles) {
        drawObstacle(ob, groundY, timeSec);
      }

      // Ember sparks
      for (const p of sim.embers) {
        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.fillStyle = `rgba(248, 113, 113, ${alpha * 0.85})`;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }

      // Lost Signal Creature
      drawCreature(
        sim.playerX,
        sim.playerY,
        stateRef.current,
        sim.runFrame,
        sim.idleTimer,
        Math.min(1, sim.deathTimer / 0.55),
      );
    };

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const sim = simRef.current;
      const state = stateRef.current;
      const groundY = sim.logicalH - GROUND_OFFSET;

      if (state === 'IDLE') {
        sim.idleTimer += dt;
        sim.ridgeScroll += dt * 8;
        sim.playerY = groundY - CREATURE_SIZE;
      } else if (state === 'PLAYING') {
        // Progressive fair speed increase
        const maxSpeed = sim.logicalW < 460 ? 430 : 510;
        sim.speed = Math.min(maxSpeed, sim.speed + dt * 6.2);

        const moveDx = sim.speed * dt;
        sim.distance += moveDx * 0.085;
        sim.groundScroll += moveDx;
        sim.ridgeScroll += moveDx * 0.28;

        // Score update throttled to integer changes
        const intScore = Math.floor(sim.distance);
        if (intScore !== lastScoreDisplayRef.current) {
          lastScoreDisplayRef.current = intScore;
          setScore(intScore);
        }

        // Jump buffer countdown
        if (sim.jumpBufferMs > 0) {
          sim.jumpBufferMs = Math.max(0, sim.jumpBufferMs - dt * 1000);
        }

        // Player vertical physics
        if (!sim.isGrounded) {
          sim.playerVy += GRAVITY * dt;
          sim.playerY += sim.playerVy * dt;
          if (sim.playerY >= groundY - CREATURE_SIZE) {
            sim.playerY = groundY - CREATURE_SIZE;
            sim.playerVy = 0;
            sim.isGrounded = true;
            if (sim.jumpBufferMs > 0) {
              sim.jumpBufferMs = 0;
              sim.playerVy = JUMP_VELOCITY;
              sim.isGrounded = false;
              onPlayJump();
            }
          }
        }

        // Running animation cadence
        sim.runFrameTimer += dt;
        if (sim.runFrameTimer > 0.13) {
          sim.runFrameTimer = 0;
          sim.runFrame = sim.runFrame === 0 ? 1 : 0;
          if (sim.isGrounded) {
            sim.embers.push({
              x: sim.playerX + 4,
              y: groundY - 3,
              vx: -sim.speed * 0.35,
              vy: -14 - Math.random() * 24,
              life: 0,
              maxLife: 0.25,
              size: 2,
            });
          }
        }

        // Spawn obstacles with mathematically guaranteed fair jumpable gap
        sim.nextSpawnDist -= moveDx;
        if (sim.nextSpawnDist <= 0) {
          const candidates = OBSTACLE_KINDS.filter((k) => k !== sim.lastKind);
          const kind = candidates[Math.floor(Math.random() * candidates.length)];
          sim.lastKind = kind;
          const spec = OBSTACLE_SPECS[kind];

          sim.obstacles.push({
            x: sim.logicalW + 24,
            width: spec.w,
            height: spec.h,
            kind,
            phase: Math.random() * Math.PI * 2,
          });

          // Air time for full jump ~ 2 * 625 / 1780 = 0.70s
          const minSafeGap = sim.speed * 0.62 + 88;
          const randomExtra = 90 + Math.random() * 190;
          sim.nextSpawnDist = minSafeGap + randomExtra;
        }

        // Update obstacles & check forgiving AABB collision
        const pBox = {
          left: sim.playerX + 6,
          right: sim.playerX + CREATURE_SIZE - 6,
          top: sim.playerY + 5,
          bottom: sim.playerY + CREATURE_SIZE - 2,
        };

        for (let i = sim.obstacles.length - 1; i >= 0; i--) {
          const ob = sim.obstacles[i];
          ob.x -= moveDx;

          const oBox = {
            left: ob.x + 4,
            right: ob.x + ob.width - 4,
            top: groundY - ob.height + 4,
            bottom: groundY,
          };

          const collided =
            pBox.right > oBox.left &&
            pBox.left < oBox.right &&
            pBox.bottom > oBox.top &&
            pBox.top < oBox.bottom;

          if (collided) {
            onPlayCollision();
            sim.deathTimer = 0;
            // Scatter crimson signal pixels on collision
            for (let k = 0; k < 14; k++) {
              const angle = Math.random() * Math.PI * 2;
              const spd = 40 + Math.random() * 130;
              sim.embers.push({
                x: sim.playerX + CREATURE_SIZE * 0.5,
                y: sim.playerY + CREATURE_SIZE * 0.5,
                vx: Math.cos(angle) * spd,
                vy: Math.sin(angle) * spd - 30,
                life: 0,
                maxLife: 0.45 + Math.random() * 0.35,
                size: 2.5,
              });
            }

            const finalScore = Math.floor(sim.distance);
            setScore(finalScore);
            if (finalScore > bestScoreRef.current) {
              bestScoreRef.current = finalScore;
              setBestScore(finalScore);
              saveBestScore(finalScore);
              setIsNewBest(true);
            }
            setSyncedState('GAME_OVER');
            break;
          }

          if (ob.x + ob.width < -30) {
            sim.obstacles.splice(i, 1);
          }
        }
      } else if (state === 'GAME_OVER') {
        sim.deathTimer = Math.min(1, sim.deathTimer + dt);
      }

      // Update ember particles
      for (let i = sim.embers.length - 1; i >= 0; i--) {
        const p = sim.embers[i];
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.life >= p.maxLife) {
          sim.embers.splice(i, 1);
        }
      }

      renderScene(now * 0.001);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [onPlayJump, onPlayCollision, setSyncedState]);

  return (
    <section
      aria-label={copy.sectionKicker}
      className="mx-auto w-full max-w-2xl pt-6 pb-10"
    >
      {/* Top HUD Bar */}
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3">
        <p className="font-mono-tech text-[11px] sm:text-xs tracking-[0.16em] text-slate-400 uppercase">
          {copy.sectionKicker}
        </p>

        <div className="flex items-center gap-4 font-mono-tech text-xs sm:text-sm">
          <span className="text-slate-300">
            {copy.scoreLabel}{' '}
            <strong className="text-white font-medium">{String(score).padStart(4, '0')}</strong>
          </span>
          <span className="text-slate-500" aria-hidden="true">
            ·
          </span>
          <span className="text-slate-400">
            {copy.bestLabel}{' '}
            <strong className="text-red-300 font-medium">{String(bestScore).padStart(4, '0')}</strong>
          </span>
        </div>
      </div>

      {/* Responsive Game Viewport */}
      <div
        ref={containerRef}
        className="relative w-full overflow-hidden rounded-2xl border border-white/12 bg-[#060a14] shadow-[0_20px_60px_rgba(0,0,0,0.6)]"
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handleCanvasPointerDown}
          aria-label={copy.tapToEscape}
          style={{
            touchAction: gameState === 'PLAYING' ? 'none' : 'pan-y',
          }}
          className="block w-full select-none cursor-pointer"
        />

        {/* IDLE Discovery Prompt Overlay */}
        {gameState === 'IDLE' && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-t from-[#05070d]/55 via-transparent to-[#05070d]/35 px-4 text-center">
            <button
              type="button"
              onClick={startGame}
              className="pointer-events-auto min-h-[48px] rounded-xl border border-red-800/65 bg-[#0b101d]/88 px-5 py-2.5 font-mono-tech text-xs sm:text-sm font-medium tracking-[0.14em] text-red-100 hover:bg-[#190c12] hover:border-red-600/80 active:scale-[0.98] transition-all cursor-pointer"
            >
              {copy.tapToEscape}
            </button>
            <p className="mt-2.5 text-[11px] sm:text-xs text-slate-300/90">
              <span className="hidden sm:inline">{copy.idleHintDesktop}</span>
              <span className="sm:hidden">{copy.idleHintMobile}</span>
            </p>
          </div>
        )}

        {/* PAUSED Overlay (triggered when switching browser tabs) */}
        {gameState === 'PAUSED' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#05070d]/82 backdrop-blur-xs px-4 text-center">
            <p className="font-mono-tech text-xs sm:text-sm tracking-[0.16em] text-slate-200 uppercase">
              {copy.pausedTitle}
            </p>
            <button
              type="button"
              onClick={resumeGame}
              className="mt-4 min-h-[46px] inline-flex items-center gap-2 rounded-xl bg-[#991b1b] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#b91c1c] transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{copy.resumeButton}</span>
            </button>
          </div>
        )}

        {/* GAME OVER Overlay with Separate Functional RETRY Button */}
        {gameState === 'GAME_OVER' && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute inset-0 flex flex-col items-center justify-center bg-[#05070d]/84 backdrop-blur-xs px-4 text-center"
          >
            <p className="font-display text-xl sm:text-2xl font-semibold tracking-[0.14em] text-red-400">
              {copy.signalLost}
            </p>
            <p className="mt-1.5 font-mono-tech text-xs sm:text-sm text-slate-200">
              {copy.finalScoreLabel}: <span className="text-white font-semibold">{score}</span>
              {isNewBest && (
                <span className="ml-2 text-amber-300">· {copy.newBestLabel}</span>
              )}
            </p>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                startGame();
              }}
              className="mt-4 min-h-[48px] min-w-[132px] inline-flex items-center justify-center gap-2 rounded-xl border border-red-700/70 bg-[#991b1b] px-5 py-2.5 font-mono-tech text-xs sm:text-sm font-medium tracking-[0.12em] text-white hover:bg-[#b91c1c] active:scale-[0.98] transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{copy.retryButton}</span>
            </button>
          </div>
        )}
      </div>

      {/* Controls Caption Below Game Area */}
      <div className="mt-2.5 flex items-center justify-between text-[11px] sm:text-xs text-slate-400 font-mono-tech">
        <span className="hidden sm:inline">{copy.controlsDesktop}</span>
        <span className="sm:hidden">{copy.controlsMobile}</span>
      </div>
    </section>
  );
}

import {useEffect, useState} from 'react';
import type {RouteMode} from '../types';

interface StationBackgroundProps {
  mode: RouteMode;
  isChaotic?: boolean;
}

const LANDSCAPE_IMG = '/src/assets/images/abandoned_radio_landscape_1795976524644.jpg';
const MOBILE_IMG = '/src/assets/images/abandoned_radio_mobile_1795976525295.jpg';

export function StationBackground({mode, isChaotic = false}: StationBackgroundProps) {
  const [landscapeFailed, setLandscapeFailed] = useState(false);
  const [mobileFailed, setMobileFailed] = useState(false);
  const [scrollOffset, setScrollOffset] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const capped = Math.min(window.scrollY * 0.045, 42);
        setScrollOffset(capped);
        ticking = false;
      });
    };

    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden bg-[#05070d] pointer-events-none select-none"
    >
      {/* Base midnight-navy atmospheric gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 62% 24%, rgba(20, 32, 56, 0.58) 0%, rgba(8, 12, 22, 0.92) 55%, #05070d 100%)',
        }}
      />

      {/* Responsive photographic backdrop (portrait for mobile, wide for tablet/desktop) */}
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          transform: `translate3d(0, ${-scrollOffset}px, 0) scale(1.06)`,
          opacity: isChaotic ? 0.54 : 0.44,
        }}
      >
        {!mobileFailed && (
          <img
            src={MOBILE_IMG}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setMobileFailed(true)}
            className="block md:hidden w-full h-full object-cover object-[56%_22%]"
          />
        )}
        {!landscapeFailed && (
          <img
            src={LANDSCAPE_IMG}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setLandscapeFailed(true)}
            className="hidden md:block w-full h-full object-cover object-[58%_30%]"
          />
        )}

        {/* Fallback SVG silhouette if images fail to load */}
        {(landscapeFailed || mobileFailed) && (
          <svg
            viewBox="0 0 1200 800"
            preserveAspectRatio="xMidYMid slice"
            className={`w-full h-full opacity-55 ${
              landscapeFailed && mobileFailed
                ? 'block'
                : mobileFailed
                  ? 'block md:hidden'
                  : 'hidden md:block'
            }`}
          >
            <path
              d="M0 640 Q280 570 560 605 T1200 580 L1200 800 L0 800 Z"
              fill="#080c15"
            />
            <rect x="470" y="510" width="165" height="95" fill="#0c111d" />
            <g stroke="#1b2438" strokeWidth="4" fill="none">
              <path d="M740 600 L792 170 L824 600" />
              <path d="M750 510 L814 510 M760 420 L808 420 M770 330 L801 330 M780 250 L796 250" />
              <path d="M745 560 L810 470 M816 560 L754 470 M758 465 L805 380 M809 465 L764 380" />
            </g>
          </svg>
        )}
      </div>

      {/* Faint red warning beacon glow aligned with the damaged transmission tower */}
      <div
        className="animate-beacon absolute rounded-full"
        style={{
          top: '21%',
          right: '26%',
          width: '12px',
          height: '12px',
          background: 'radial-gradient(circle, rgba(239,68,68,0.95) 0%, rgba(185,28,28,0.45) 45%, transparent 72%)',
          boxShadow: '0 0 28px 10px rgba(220, 38, 38, 0.25)',
        }}
      />

      {/* Subtle pair of glowing red eyes near the tower on 404 — eerie, never a jumpscare */}
      {mode === 'not-found' && (
        <div
          className="animate-tower-eyes absolute flex items-center gap-[5px]"
          style={{
            top: '35%',
            right: '21%',
          }}
        >
          <span
            className="block w-[4px] h-[3px] rounded-full bg-red-500/90"
            style={{boxShadow: '0 0 8px 2px rgba(220, 38, 38, 0.65)'}}
          />
          <span
            className="block w-[4px] h-[3px] rounded-full bg-red-500/90"
            style={{boxShadow: '0 0 8px 2px rgba(220, 38, 38, 0.65)'}}
          />
        </div>
      )}

      {/* Drifting low atmospheric fog layers */}
      <div
        className="animate-fog-slow absolute -inset-x-16 bottom-0 h-[52%]"
        style={{
          background:
            'radial-gradient(ellipse 65% 48% at 32% 85%, rgba(44, 62, 92, 0.24) 0%, transparent 72%), radial-gradient(ellipse 60% 42% at 75% 90%, rgba(30, 44, 70, 0.22) 0%, transparent 70%)',
        }}
      />
      <div
        className="animate-fog-reverse absolute -inset-x-12 top-[28%] h-[42%]"
        style={{
          background:
            'radial-gradient(ellipse 55% 40% at 65% 50%, rgba(28, 40, 66, 0.18) 0%, transparent 70%)',
        }}
      />

      {/* Chaotic subtle red atmospheric wash during the 6th secret frequency */}
      {isChaotic && (
        <div
          className="absolute inset-0 transition-opacity duration-300"
          style={{
            background:
              'radial-gradient(ellipse 70% 60% at 50% 35%, rgba(153, 27, 27, 0.22) 0%, rgba(5, 7, 13, 0.55) 75%)',
          }}
        />
      )}

      {/* Measured contrast scrim ensuring crisp text legibility across all screen sizes */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(5,7,13,0.72) 0%, rgba(5,7,13,0.42) 34%, rgba(5,7,13,0.68) 72%, rgba(5,7,13,0.92) 100%)',
        }}
      />
    </div>
  );
}

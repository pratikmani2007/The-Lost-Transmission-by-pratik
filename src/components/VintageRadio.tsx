import {ChevronLeft, ChevronRight, Radio, Volume2, VolumeX, AlertTriangle} from 'lucide-react';
import {useEffect, useState} from 'react';
import type {TranslationBundle} from '../i18n/translations';
import type {RadioChannelMeta, RegularChannelIndex} from '../types';

export const RADIO_CHANNELS: RadioChannelMeta[] = [
  {index: 0, frequency: '64.2 MHz', dialPercent: 14, signalBars: 3, code: 'CH-01'},
  {index: 1, frequency: '79.8 MHz', dialPercent: 32, signalBars: 4, code: 'CH-02'},
  {index: 2, frequency: '93.5 MHz', dialPercent: 51, signalBars: 5, code: 'CH-03'},
  {index: 3, frequency: '101.7 MHz', dialPercent: 70, signalBars: 2, code: 'CH-04'},
  {index: 4, frequency: '108.4 MHz', dialPercent: 86, signalBars: 4, code: 'CH-05'},
];

interface VintageRadioProps {
  formattedUrl: {
    display: string;
    fullText: string;
    truncated: boolean;
  };
  activeChannel: RegularChannelIndex;
  onSelectChannel: (channel: RegularChannelIndex) => void;
  isChaotic: boolean;
  chaoticSecondsLeft: number;
  allFragmentsFound: boolean;
  onTriggerChaotic: () => void;
  isMuted: boolean;
  audioUnlocked: boolean;
  onToggleMute: () => void;
  onUnlockAudio: () => void;
  copy: TranslationBundle['radio'];
  audioPrompt: string;
  requestedSignalLabel: string;
  audioOffLabel: string;
  audioOnLabel: string;
  chassisFragmentSlot?: React.ReactNode;
}

const DIAL_TICKS = [60, 70, 80, 90, 100, 110];

export function VintageRadio({
  formattedUrl,
  activeChannel,
  onSelectChannel,
  isChaotic,
  chaoticSecondsLeft,
  allFragmentsFound,
  onTriggerChaotic,
  isMuted,
  audioUnlocked,
  onToggleMute,
  onUnlockAudio,
  copy,
  audioPrompt,
  requestedSignalLabel,
  audioOffLabel,
  audioOnLabel,
  chassisFragmentSlot,
}: VintageRadioProps) {
  const [staticFlash, setStaticFlash] = useState(false);
  const [meterJitter, setMeterJitter] = useState(0);
  const [glitchFreq, setGlitchFreq] = useState('00.0 MHz');

  const meta = RADIO_CHANNELS[activeChannel];
  const channelCopy = copy.channels[activeChannel];

  const handleStep = (delta: -1 | 1) => {
    if (isChaotic) return;
    onUnlockAudio();
    const next = (((activeChannel + delta) % 5) + 5) % 5;
    setStaticFlash(true);
    onSelectChannel(next as RegularChannelIndex);
  };

  useEffect(() => {
    if (!staticFlash) return;
    const id = window.setTimeout(() => setStaticFlash(false), 240);
    return () => window.clearTimeout(id);
  }, [staticFlash]);

  // Keyboard Left / Right arrow tuning support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isChaotic) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleStep(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleStep(1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // Gentle signal meter fluctuation & controlled chaotic frequency drift
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced && !isChaotic) return;

    const interval = window.setInterval(
      () => {
        setMeterJitter((prev) => (prev === 0 ? 1 : prev === 1 ? -1 : 0));
        if (isChaotic) {
          const fake = (Math.random() * 99.9).toFixed(1).padStart(4, '0');
          setGlitchFreq(`${fake} MHz`);
        }
      },
      isChaotic ? 260 : 1200,
    );

    return () => window.clearInterval(interval);
  }, [isChaotic]);

  const effectiveBars = isChaotic
    ? 6
    : Math.max(1, Math.min(6, meta.signalBars + meterJitter));

  return (
    <section
      aria-label={copy.unitLabel}
      className={`relative w-full max-w-2xl mx-auto rounded-2xl border transition-colors duration-300 ${
        isChaotic
          ? 'animate-chaotic-radio border-red-700/80 bg-[#12090d]/92 shadow-[0_24px_80px_rgba(127,29,29,0.35)]'
          : 'border-white/12 bg-[#0a0f1c]/88 shadow-[0_24px_70px_rgba(0,0,0,0.65)]'
      } backdrop-blur-md`}
    >
      {/* Subtle chassis corner hardware screws + optional hidden fragment slot */}
      <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5 min-w-0">
          <Radio
            className={`w-4 h-4 shrink-0 ${isChaotic ? 'text-red-400' : 'text-red-500/80'}`}
            aria-hidden="true"
          />
          <span className="font-mono-tech text-[11px] sm:text-xs tracking-[0.16em] text-slate-400 truncate uppercase">
            {copy.unitLabel}
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {chassisFragmentSlot}
          <span className="font-mono-tech text-xs text-slate-400">
            {isChaotic ? 'CH-06' : meta.code}
          </span>
        </div>
      </div>

      {/* Main Analog Receiver Faceplate */}
      <div className="p-4 sm:p-6 space-y-5">
        {/* Illuminated Shortwave Display Window */}
        <div
          className={`relative overflow-hidden rounded-xl border px-4 py-4 sm:px-5 sm:py-5 radio-screen-lines ${
            isChaotic
              ? 'border-red-600/60 bg-[#17070a]'
              : 'border-white/10 bg-[#050811]'
          }`}
        >
          {/* Subtle sweep bar during tuning static or chaotic interference */}
          {(staticFlash || isChaotic) && (
            <div
              aria-hidden="true"
              className="animate-scanline pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-transparent via-red-500/18 to-transparent"
            />
          )}

          {/* Top Row: Large 404 Tube Readout + Frequency & Signal Strength */}
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/[0.08] pb-3.5">
            <div className="flex items-baseline gap-3">
              <span
                className={`font-mono-tech text-3xl sm:text-4xl font-semibold tracking-wider ${
                  isChaotic ? 'text-red-400' : 'text-[#f2d6d6]'
                }`}
              >
                404
              </span>
              <span className="font-mono-tech text-xs text-slate-400">
                {copy.frequencyLabel}
              </span>
            </div>

            <div className="flex items-end gap-4">
              <div className="text-right">
                <p
                  className={`font-mono-tech text-xl sm:text-2xl font-medium tracking-tight ${
                    isChaotic ? 'text-red-400' : 'text-red-300'
                  }`}
                >
                  {isChaotic ? glitchFreq : meta.frequency}
                </p>
              </div>

              {/* Signal Strength Meter */}
              <div
                className="flex items-end gap-[3px] h-6 pb-0.5"
                aria-label={`${copy.signalLabel}: ${effectiveBars}/6`}
                title={`${copy.signalLabel}: ${effectiveBars}/6`}
              >
                {[1, 2, 3, 4, 5, 6].map((level) => {
                  const active = level <= effectiveBars;
                  return (
                    <span
                      key={level}
                      className={`w-[4px] rounded-[1px] transition-colors duration-200 ${
                        active
                          ? isChaotic
                            ? 'bg-red-500'
                            : level >= 5
                              ? 'bg-red-400'
                              : 'bg-amber-200/80'
                          : 'bg-white/10'
                      }`}
                      style={{height: `${30 + level * 11}%`}}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Dynamic Requested URL Readout */}
          <div className="mt-3.5">
            <p className="font-mono-tech text-[11px] tracking-[0.14em] text-slate-400 uppercase">
              {requestedSignalLabel}
            </p>
            <p
              title={formattedUrl.truncated ? formattedUrl.fullText : undefined}
              className="mt-1 font-mono-tech text-sm sm:text-base font-medium tracking-[0.06em] text-[#f3f5fa] break-words leading-snug"
            >
              {formattedUrl.display}
            </p>
          </div>

          {/* Analog Tuning Scale & Sliding Needle */}
          <div className="mt-4 pt-3 border-t border-white/[0.06]">
            <div className="relative h-7 flex items-center">
              <div className="w-full h-[2px] bg-white/15 rounded-full" />
              {/* Tick marks */}
              <div className="absolute inset-0 flex items-center justify-between px-1">
                {Array.from({length: 21}).map((_, i) => (
                  <span
                    key={i}
                    className={`w-[1px] ${i % 4 === 0 ? 'h-3.5 bg-slate-400/70' : 'h-2 bg-slate-600/60'}`}
                  />
                ))}
              </div>
              {/* Illuminated Tuning Needle */}
              <div
                className="absolute top-0 bottom-0 w-[3px] rounded-full bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.85)] transition-all duration-300 ease-out"
                style={{
                  left: isChaotic ? '4%' : `${meta.dialPercent}%`,
                }}
              />
            </div>
            <div className="mt-1 flex justify-between font-mono-tech text-[10px] text-slate-500">
              {DIAL_TICKS.map((tick) => (
                <span key={tick}>{tick}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Active Channel Details or Chaotic 6th Frequency Readout */}
        <div
          aria-live="polite"
          className="space-y-2 px-1"
        >
          {isChaotic ? (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-red-400">
                <div className="flex items-center gap-2 font-mono-tech text-xs sm:text-sm font-medium">
                  <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {copy.secretChannel.frequency} · {copy.secretChannel.name}
                  </span>
                </div>
                <span className="font-mono-tech text-xs text-red-300">
                  {copy.secretChannel.countdownPrefix} {chaoticSecondsLeft}s
                </span>
              </div>
              <p className="text-xs sm:text-sm text-red-200/85">
                {copy.secretChannel.warning}
              </p>
              <p className="font-mono-tech text-sm sm:text-[15px] leading-relaxed text-red-100">
                “{copy.secretChannel.transmission}”
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base sm:text-lg font-medium text-[#f1f4fa]">
                  {channelCopy.name}
                </h2>
                <span className="font-mono-tech text-xs text-slate-400">
                  {copy.channelLabel} {activeChannel + 1} / 5
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                {channelCopy.description}
              </p>
              <p className="pt-1 font-mono-tech text-xs sm:text-[13px] leading-relaxed text-slate-200/90">
                “{channelCopy.transmission}”
              </p>
            </div>
          )}
        </div>

        {/* Primary Tactile Radio Controls — Touch-First >= 48px targets */}
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => handleStep(-1)}
            disabled={isChaotic}
            aria-label={copy.prevChannel}
            className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-xl border border-white/12 bg-[#111827]/90 px-4 py-3 text-sm font-medium text-slate-100 hover:border-white/25 hover:bg-[#172033] active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="truncate">{copy.prevChannel}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (!audioUnlocked) {
                onUnlockAudio();
              } else {
                onToggleMute();
              }
            }}
            aria-label={!audioUnlocked ? audioPrompt : isMuted ? 'Unmute' : 'Mute'}
            className={`min-h-[48px] min-w-[48px] px-4 py-3 rounded-xl border text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
              !audioUnlocked
                ? 'border-red-700/70 bg-red-950/60 text-red-100 hover:bg-red-900/70'
                : isMuted
                  ? 'border-white/12 bg-[#0f1625] text-slate-300 hover:text-white'
                  : 'border-red-800/60 bg-red-950/40 text-red-100 hover:bg-red-950/70'
            }`}
          >
            {!audioUnlocked || isMuted ? (
              <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <Volume2 className="w-4 h-4 shrink-0 text-red-400" aria-hidden="true" />
            )}
            <span>
              {!audioUnlocked
                ? audioPrompt
                : isMuted
                  ? audioOffLabel
                  : audioOnLabel}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleStep(1)}
            disabled={isChaotic}
            aria-label={copy.nextChannel}
            className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-xl border border-white/12 bg-[#111827]/90 px-4 py-3 text-sm font-medium text-slate-100 hover:border-white/25 hover:bg-[#172033] active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            <span className="truncate">{copy.nextChannel}</span>
            <ChevronRight className="w-5 h-5 shrink-0" aria-hidden="true" />
          </button>
        </div>

        {/* Direct 5-band tactile selector row */}
        <div className="flex items-center justify-between gap-1.5 pt-1" role="tablist" aria-label={copy.channelLabel}>
          {RADIO_CHANNELS.map((ch) => {
            const selected = !isChaotic && activeChannel === ch.index;
            return (
              <button
                key={ch.code}
                type="button"
                role="tab"
                aria-selected={selected}
                disabled={isChaotic}
                onClick={() => {
                  onUnlockAudio();
                  setStaticFlash(true);
                  onSelectChannel(ch.index);
                }}
                className={`min-h-[44px] flex-1 rounded-lg border font-mono-tech text-[11px] sm:text-xs transition-colors cursor-pointer disabled:opacity-40 ${
                  selected
                    ? 'border-red-700/75 bg-red-950/55 text-red-100'
                    : 'border-white/[0.08] bg-[#070b15]/80 text-slate-400 hover:border-white/20 hover:text-slate-200'
                }`}
              >
                {ch.frequency.replace(' MHz', '')}
              </button>
            );
          })}
        </div>

        {/* Secret 6th Chaotic Frequency Trigger (appears only once unlocked via discoveries) */}
        {allFragmentsFound && (
          <div className="pt-2 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={onTriggerChaotic}
              disabled={isChaotic}
              className="min-h-[48px] w-full inline-flex items-center justify-center gap-2.5 rounded-xl border border-red-700/70 bg-[#2a0a0e]/85 px-4 py-3 font-mono-tech text-xs sm:text-sm font-medium text-red-100 hover:bg-[#3d0e14] disabled:opacity-60 transition-colors cursor-pointer"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 text-red-400" aria-hidden="true" />
              <span>
                {isChaotic
                  ? `${copy.secretChannel.countdownPrefix} ${chaoticSecondsLeft}s`
                  : copy.secretChannel.triggerButton}
              </span>
            </button>
          </div>
        )}

        {/* Helpful muted / input notice */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] sm:text-xs text-slate-500">
          <span>
            <span className="hidden sm:inline">{copy.keyboardHint}</span>
            <span className="sm:hidden">{copy.touchHint}</span>
          </span>
          {isMuted && audioUnlocked && (
            <span className="text-amber-300/80">{copy.mutedNotice}</span>
          )}
        </div>
      </div>
    </section>
  );
}

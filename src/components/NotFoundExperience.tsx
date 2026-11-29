import {ArrowDown, Compass, Home} from 'lucide-react';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import type {TranslationBundle} from '../i18n/translations';
import type {RegularChannelIndex} from '../types';
import {loadCollectedFragments, saveCollectedFragments} from '../utils/storage';
import {formatPathForRadio, generateRandomLostPath} from '../utils/urlFormatter';
import {EscapeStationGame} from './EscapeStationGame';
import {FRAGMENT_IDS, HiddenFragmentNode, SignalFragmentsPanel} from './SignalFragments';
import {VintageRadio} from './VintageRadio';

interface NotFoundExperienceProps {
  pathname: string;
  copy: TranslationBundle;
  isMuted: boolean;
  audioUnlocked: boolean;
  isChaotic: boolean;
  onChaoticChange: (chaotic: boolean) => void;
  onToggleMute: () => void;
  onUnlockAudio: () => Promise<boolean>;
  onSelectChannel: (channel: RegularChannelIndex) => void;
  onStartChaoticAudio: () => void;
  onStopChaoticAudio: () => void;
  onPlayDiscovery: () => void;
  onPlayFinalTransmission: () => void;
  onPlayJump: () => void;
  onPlayCollision: () => void;
}

const CHAOTIC_DURATION_SECONDS = 10;

export function NotFoundExperience({
  pathname,
  copy,
  isMuted,
  audioUnlocked,
  isChaotic,
  onChaoticChange,
  onToggleMute,
  onUnlockAudio,
  onSelectChannel,
  onStartChaoticAudio,
  onStopChaoticAudio,
  onPlayDiscovery,
  onPlayFinalTransmission,
  onPlayJump,
  onPlayCollision,
}: NotFoundExperienceProps) {
  const [activeChannel, setActiveChannel] = useState<RegularChannelIndex>(0);
  const [collectedIds, setCollectedIds] = useState<string[]>(() => loadCollectedFragments());
  const [activeFragmentIndex, setActiveFragmentIndex] = useState<number | null>(null);
  const [discoveryToast, setDiscoveryToast] = useState<string | null>(null);
  const [chaoticSecondsLeft, setChaoticSecondsLeft] = useState<number>(CHAOTIC_DURATION_SECONDS);

  const chaoticTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const formattedUrl = useMemo(() => formatPathForRadio(pathname), [pathname]);
  const allFragmentsFound = collectedIds.length >= FRAGMENT_IDS.length;

  const showToast = useCallback((message: string) => {
    setDiscoveryToast(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setDiscoveryToast(null);
    }, 3200);
  }, []);

  const handleChannelChange = useCallback(
    (next: RegularChannelIndex) => {
      setActiveChannel(next);
      onSelectChannel(next);
    },
    [onSelectChannel],
  );

  const handleInspectFragment = useCallback(
    async (index: 0 | 1 | 2 | 3 | 4) => {
      await onUnlockAudio();
      const id = FRAGMENT_IDS[index];
      setActiveFragmentIndex(index);

      if (collectedIds.includes(id)) {
        showToast(copy.fragments.alreadyCollected);
        return;
      }

      const updated = [...collectedIds, id];
      setCollectedIds(updated);
      saveCollectedFragments(updated);

      if (updated.length >= FRAGMENT_IDS.length) {
        onPlayFinalTransmission();
        showToast(copy.fragments.finalTransmission.title);
      } else {
        onPlayDiscovery();
        showToast(
          `${copy.fragments.collectedToast} (${updated.length}/${FRAGMENT_IDS.length})`,
        );
      }
    },
    [
      collectedIds,
      copy.fragments.alreadyCollected,
      copy.fragments.collectedToast,
      copy.fragments.finalTransmission.title,
      onPlayDiscovery,
      onPlayFinalTransmission,
      onUnlockAudio,
      showToast,
    ],
  );

  const handleTriggerChaotic = useCallback(async () => {
    if (isChaotic || !allFragmentsFound) return;
    await onUnlockAudio();

    onChaoticChange(true);
    setChaoticSecondsLeft(CHAOTIC_DURATION_SECONDS);
    onStartChaoticAudio();

    if (chaoticTimerRef.current !== null) {
      window.clearInterval(chaoticTimerRef.current);
    }

    const startedAt = Date.now();
    chaoticTimerRef.current = window.setInterval(() => {
      const elapsedSec = Math.floor((Date.now() - startedAt) / 1000);
      const remaining = Math.max(0, CHAOTIC_DURATION_SECONDS - elapsedSec);
      setChaoticSecondsLeft(remaining);

      if (remaining <= 0) {
        if (chaoticTimerRef.current !== null) {
          window.clearInterval(chaoticTimerRef.current);
          chaoticTimerRef.current = null;
        }
        onChaoticChange(false);
        onStopChaoticAudio();
      }
    }, 250);
  }, [
    allFragmentsFound,
    isChaotic,
    onChaoticChange,
    onStartChaoticAudio,
    onStopChaoticAudio,
    onUnlockAudio,
  ]);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (chaoticTimerRef.current !== null) {
        window.clearInterval(chaoticTimerRef.current);
      }
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleReturnHome = () => {
    // Genuine navigation to `/` (HTTP 200)
    window.location.assign('/');
  };

  const handleGetLostFurther = () => {
    // Genuine navigation to a newly generated nonexistent URL (HTTP 404)
    const nextPath = generateRandomLostPath(pathname);
    window.location.assign(nextPath);
  };

  return (
    <main id="main-content" className="relative z-20 w-full">
      {/* Subtle Discovery Toast Feedback */}
      {discoveryToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-40 -translate-x-1/2 max-w-[92vw] rounded-lg border border-red-800/60 bg-[#0b101d]/95 px-4 py-2.5 text-center font-mono-tech text-xs text-red-100 shadow-lg backdrop-blur-md"
        >
          {discoveryToast}
        </div>
      )}

      {/* Primary 404 Stage: 404 Heading -> Explanation -> Vintage Radio -> Navigation */}
      <div className="mx-auto w-full max-w-5xl px-4 pt-6 pb-10 sm:px-8 sm:pt-10">
        {/* Subtle Hidden Fragment #1 near Upper Tower Horizon */}
        <div className="mx-auto flex w-full max-w-2xl items-center justify-between pb-2">
          <span className="font-mono-tech text-[11px] tracking-[0.2em] text-slate-500 uppercase">
            HTTP 404
          </span>
          <HiddenFragmentNode
            index={0}
            collected={collectedIds.includes(FRAGMENT_IDS[0])}
            onInspect={handleInspectFragment}
            ariaPrefix={copy.fragments.hiddenButtonPrefix}
            locationLabel={copy.fragments.items[0].location}
          />
        </div>

        {/* Large 404 Heading & Mandatory Translated Explanation Above the Radio */}
        <header className="mx-auto max-w-2xl text-center">
          <h1 className="font-display text-[clamp(3.75rem,14vw,6.25rem)] font-bold leading-none tracking-[0.14em] text-[#f3f5fa] drop-shadow-[0_6px_28px_rgba(185,28,28,0.28)]">
            {copy.notFound.headingCode}
          </h1>

          <p className="mt-4 mx-auto max-w-[46ch] text-base sm:text-lg leading-relaxed text-[#e1e6f2]">
            {copy.notFound.explanation}
          </p>
        </header>

        {/* Central Interactive Vintage Shortwave Radio */}
        <div className="mt-7 sm:mt-8">
          <VintageRadio
            formattedUrl={formattedUrl}
            activeChannel={activeChannel}
            onSelectChannel={handleChannelChange}
            isChaotic={isChaotic}
            chaoticSecondsLeft={chaoticSecondsLeft}
            allFragmentsFound={allFragmentsFound}
            onTriggerChaotic={handleTriggerChaotic}
            isMuted={isMuted}
            audioUnlocked={audioUnlocked}
            onToggleMute={onToggleMute}
            onUnlockAudio={onUnlockAudio}
            copy={copy.radio}
            audioPrompt={copy.notFound.audioPrompt}
            requestedSignalLabel={copy.notFound.requestedSignalLabel}
            audioOffLabel={copy.header.audioOffLabel}
            audioOnLabel={copy.header.audioOnLabel}
            chassisFragmentSlot={
              /* Hidden Fragment #2 integrated discreetly into the receiver chassis */
              <HiddenFragmentNode
                index={1}
                collected={collectedIds.includes(FRAGMENT_IDS[1])}
                onInspect={handleInspectFragment}
                ariaPrefix={copy.fragments.hiddenButtonPrefix}
                locationLabel={copy.fragments.items[1].location}
              />
            }
          />
        </div>

        {/* Navigation: RETURN TO THE STATION (HTTP 200) & GET LOST FURTHER (HTTP 404) */}
        <nav
          aria-label="Station navigation"
          className="mx-auto mt-6 grid w-full max-w-2xl grid-cols-1 sm:grid-cols-2 gap-3"
        >
          <button
            type="button"
            onClick={handleReturnHome}
            className="min-h-[48px] w-full inline-flex items-center justify-center gap-2.5 rounded-xl border border-white/14 bg-[#0b1120]/90 px-5 py-3 text-sm font-medium text-[#edf0f7] hover:border-white/28 hover:bg-[#121a2e] active:scale-[0.99] transition-all cursor-pointer"
          >
            <Home className="w-4 h-4 shrink-0 text-slate-300" aria-hidden="true" />
            <span>{copy.notFound.returnHome}</span>
          </button>

          <button
            type="button"
            onClick={handleGetLostFurther}
            className="min-h-[48px] w-full inline-flex items-center justify-center gap-2.5 rounded-xl border border-red-800/70 bg-[#881616]/90 px-5 py-3 text-sm font-medium text-white hover:bg-[#a61c1c] active:scale-[0.99] transition-all cursor-pointer"
          >
            <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{copy.notFound.getLostFurther}</span>
          </button>
        </nav>

        {/* Subtle Fragment #3 tucked along the buried conduit below controls */}
        <div className="mx-auto mt-8 flex w-full max-w-2xl items-center justify-between gap-4 border-t border-white/[0.07] pt-5">
          <HiddenFragmentNode
            index={2}
            collected={collectedIds.includes(FRAGMENT_IDS[2])}
            onInspect={handleInspectFragment}
            ariaPrefix={copy.fragments.hiddenButtonPrefix}
            locationLabel={copy.fragments.items[2].location}
          />
          <p className="flex items-center gap-2 text-xs text-slate-400 text-right">
            <span>{copy.notFound.scrollHint}</span>
            <ArrowDown className="w-3.5 h-3.5 shrink-0 text-slate-500" aria-hidden="true" />
          </p>
        </div>
      </div>

      {/* Exploration & Hidden Signal Fragments Log Section */}
      <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-8 sm:py-16">
        <SignalFragmentsPanel
          collectedIds={collectedIds}
          activeFragmentIndex={activeFragmentIndex}
          onSelectFragment={setActiveFragmentIndex}
          isChaotic={isChaotic}
          chaoticSecondsLeft={chaoticSecondsLeft}
          onTriggerChaotic={handleTriggerChaotic}
          copy={copy.fragments}
          secretCopy={copy.radio.secretChannel}
        />

        {/* Subtle Fragment #4 resting along the mist horizon divider */}
        <div className="mx-auto mt-14 flex w-full max-w-2xl items-center justify-end border-t border-white/[0.08] pt-6">
          <HiddenFragmentNode
            index={3}
            collected={collectedIds.includes(FRAGMENT_IDS[3])}
            onInspect={handleInspectFragment}
            ariaPrefix={copy.fragments.hiddenButtonPrefix}
            locationLabel={copy.fragments.items[3].location}
          />
        </div>
      </div>

      {/* Lower Ridge: Subtle Fragment #5 & Hidden Endless Runner ("ESCAPE THE STATION") */}
      <div className="mx-auto w-full max-w-5xl px-4 pt-6 pb-16 sm:px-8 sm:pb-24">
        <div className="mx-auto mb-4 flex w-full max-w-2xl items-center justify-start">
          <HiddenFragmentNode
            index={4}
            collected={collectedIds.includes(FRAGMENT_IDS[4])}
            onInspect={handleInspectFragment}
            ariaPrefix={copy.fragments.hiddenButtonPrefix}
            locationLabel={copy.fragments.items[4].location}
          />
        </div>

        <EscapeStationGame
          copy={copy.game}
          onUnlockAudio={onUnlockAudio}
          onPlayJump={onPlayJump}
          onPlayCollision={onPlayCollision}
        />
      </div>

      <footer className="mx-auto w-full max-w-5xl border-t border-white/[0.08] px-4 py-8 sm:px-8 pb-safe">
        <p className="font-mono-tech text-xs text-slate-500">
          {copy.footer.note}
        </p>
      </footer>
    </main>
  );
}

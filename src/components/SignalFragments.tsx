import {AlertTriangle, Check, X} from 'lucide-react';
import type {TranslationBundle} from '../i18n/translations';

export const FRAGMENT_IDS = ['frag-1', 'frag-2', 'frag-3', 'frag-4', 'frag-5'] as const;
export type FragmentId = (typeof FRAGMENT_IDS)[number];

interface HiddenFragmentNodeProps {
  index: 0 | 1 | 2 | 3 | 4;
  collected: boolean;
  onInspect: (index: 0 | 1 | 2 | 3 | 4) => void;
  ariaPrefix: string;
  locationLabel: string;
  className?: string;
}

/**
 * Subtle, atmospheric discoverable signal fragment placed in the abandoned station environment.
 * Always provides a >= 44x44px touch target without relying on desktop hover to be discoverable.
 */
export function HiddenFragmentNode({
  index,
  collected,
  onInspect,
  ariaPrefix,
  locationLabel,
  className = '',
}: HiddenFragmentNodeProps) {
  return (
    <button
      type="button"
      onClick={() => onInspect(index)}
      aria-label={`${ariaPrefix}: ${locationLabel}`}
      title={locationLabel}
      className={`group relative min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full focus-visible:outline-red-500 cursor-pointer transition-opacity ${className}`}
    >
      {/* Subtle hairline coordinate ring */}
      <span
        aria-hidden="true"
        className={`flex items-center justify-center w-7 h-7 rounded-full border transition-all duration-300 ${
          collected
            ? 'border-slate-500/40 bg-slate-900/50 text-slate-400'
            : 'animate-fragment-glint border-red-500/45 bg-red-950/35 text-red-300 group-hover:border-red-400/80 group-hover:bg-red-950/65'
        }`}
      >
        {collected ? (
          <Check className="w-3.5 h-3.5" />
        ) : (
          <span
            className="block w-1.5 h-1.5 rounded-full bg-red-400"
            style={{boxShadow: '0 0 10px 2px rgba(239, 68, 68, 0.7)'}}
          />
        )}
      </span>
      <span className="sr-only">{locationLabel}</span>
    </button>
  );
}

interface SignalFragmentsPanelProps {
  collectedIds: string[];
  activeFragmentIndex: number | null;
  onSelectFragment: (index: number | null) => void;
  isChaotic: boolean;
  chaoticSecondsLeft: number;
  onTriggerChaotic: () => void;
  copy: TranslationBundle['fragments'];
  secretCopy: TranslationBundle['radio']['secretChannel'];
}

export function SignalFragmentsPanel({
  collectedIds,
  activeFragmentIndex,
  onSelectFragment,
  isChaotic,
  chaoticSecondsLeft,
  onTriggerChaotic,
  copy,
  secretCopy,
}: SignalFragmentsPanelProps) {
  const count = collectedIds.length;
  const allFound = count >= FRAGMENT_IDS.length;
  const activeItem =
    activeFragmentIndex !== null ? copy.items[activeFragmentIndex] : null;

  return (
    <section
      aria-label={copy.sectionTitle}
      className="mx-auto w-full max-w-2xl space-y-5"
    >
      {/* Header & Clean Unboxed Progress Indicator */}
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-medium text-[#f1f4fa]">
            {copy.sectionTitle}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-400">
            {copy.sectionSubtitle}
          </p>
        </div>

        <p className="font-mono-tech text-xs sm:text-sm text-red-300 shrink-0">
          {copy.progressLabel} {count} / {FRAGMENT_IDS.length}
        </p>
      </div>

      {/* Currently Inspected Fragment Message */}
      {activeItem && (
        <div
          role="region"
          aria-live="polite"
          className="rounded-xl border border-red-900/45 bg-[#0c111e]/92 px-4 py-4 sm:px-5 sm:py-5 backdrop-blur-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono-tech text-[11px] tracking-[0.14em] text-red-400 uppercase">
                {activeItem.location}
              </p>
              <h3 className="mt-1 text-sm sm:text-base font-medium text-[#f3f5fa]">
                {activeItem.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onSelectFragment(null)}
              aria-label={copy.closeLog}
              className="min-h-[44px] min-w-[44px] -mt-2 -mr-2 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-200/92">
            “{activeItem.message}”
          </p>
        </div>
      )}

      {/* Recovered Fragments List (clickable to re-read once discovered) */}
      {count > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {FRAGMENT_IDS.map((id, index) => {
            const isFound = collectedIds.includes(id);
            const item = copy.items[index];
            if (!isFound) {
              return (
                <div
                  key={id}
                  className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-[#070b15]/50 px-3.5 py-3 text-xs text-slate-500 font-mono-tech"
                >
                  <span>0{index + 1} · {item.location}</span>
                  <span>— —</span>
                </div>
              );
            }
            const isSelected = activeFragmentIndex === index;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectFragment(isSelected ? null : index)}
                className={`min-h-[48px] flex items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-red-700/70 bg-red-950/35 text-red-100'
                    : 'border-white/12 bg-[#0b1120]/80 text-slate-200 hover:border-white/25'
                }`}
              >
                <span className="text-xs sm:text-[13px] font-medium truncate">
                  {item.title}
                </span>
                <span className="font-mono-tech text-[11px] text-red-300/85 shrink-0">
                  {copy.recoveredTag}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <p className="text-xs sm:text-sm text-slate-400">
          {copy.hintNote}
        </p>
      )}

      {/* Final Recovered Transmission & 6th Secret Frequency Unlock */}
      {allFound ? (
        <div className="rounded-xl border border-red-800/55 bg-[#12090f]/88 px-5 py-6 sm:px-6 space-y-3">
          <p className="font-mono-tech text-[11px] tracking-[0.16em] text-red-400 uppercase">
            {copy.finalTransmission.label}
          </p>
          <h3 className="font-display text-lg sm:text-xl font-medium text-[#f5f7fb]">
            {copy.finalTransmission.title}
          </h3>
          <p className="text-sm sm:text-[15px] leading-relaxed text-slate-200/92">
            {copy.finalTransmission.body}
          </p>
          <p className="text-xs sm:text-sm text-slate-400">
            {copy.finalTransmission.closingQuote}
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onTriggerChaotic}
              disabled={isChaotic}
              className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-lg border border-red-700/80 bg-[#881616]/90 px-5 py-2.5 font-mono-tech text-xs sm:text-sm font-medium text-white hover:bg-[#a61c1c] disabled:opacity-60 transition-colors cursor-pointer"
            >
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {isChaotic
                  ? `${secretCopy.countdownPrefix} ${chaoticSecondsLeft}s`
                  : secretCopy.triggerButton}
              </span>
            </button>
          </div>
        </div>
      ) : (
        <p className="font-mono-tech text-[11px] sm:text-xs text-slate-500">
          {secretCopy.lockedHint}
        </p>
      )}
    </section>
  );
}

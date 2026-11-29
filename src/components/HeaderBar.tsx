import {Volume2, VolumeX} from 'lucide-react';
import {LANGUAGE_OPTIONS, type TranslationBundle} from '../i18n/translations';
import type {Language} from '../types';

interface HeaderBarProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  isMuted: boolean;
  audioUnlocked: boolean;
  onToggleMute: () => void;
  copy: TranslationBundle['header'];
}

export function HeaderBar({
  language,
  onLanguageChange,
  isMuted,
  audioUnlocked,
  onToggleMute,
  copy,
}: HeaderBarProps) {
  return (
    <header className="sticky top-0 z-30 w-full border-b border-white/[0.08] bg-[#05070d]/82 backdrop-blur-md pt-safe">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-3 py-2 sm:px-6 sm:py-2.5">
        {/* Single-line Brand Wordmark */}
        <a
          href="/"
          className="font-display text-xs sm:text-sm md:text-base font-semibold tracking-[0.14em] text-[#edf0f7] hover:text-white transition-colors whitespace-nowrap truncate max-w-[140px] sm:max-w-none min-h-[44px] flex items-center"
        >
          {copy.brand}
        </a>

        {/* Compact Language Switcher + Global Mute Control */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <div
            role="group"
            aria-label={copy.languageLabel}
            className="flex items-center rounded-lg border border-white/10 bg-[#0b101d]/90 p-0.5"
          >
            {LANGUAGE_OPTIONS.map((opt) => {
              const active = language === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onLanguageChange(opt.code)}
                  aria-pressed={active}
                  aria-label={opt.nativeLabel}
                  className={`min-h-[40px] min-w-[38px] sm:min-w-[52px] px-2 sm:px-2.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#8f1d1d] text-white'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  <span className="sm:hidden">{opt.shortLabel}</span>
                  <span className="hidden sm:inline">{opt.nativeLabel}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? copy.unmute : copy.mute}
            aria-pressed={isMuted}
            className={`min-h-[44px] min-w-[44px] px-2.5 sm:px-3.5 rounded-lg border text-xs font-medium flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isMuted || !audioUnlocked
                ? 'border-white/12 bg-[#0b101d]/90 text-slate-300 hover:border-white/25 hover:text-white'
                : 'border-red-900/60 bg-red-950/50 text-red-100 hover:bg-red-950/80'
            }`}
          >
            {isMuted || !audioUnlocked ? (
              <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <Volume2 className="w-4 h-4 shrink-0 text-red-400" aria-hidden="true" />
            )}
            <span className="hidden md:inline">
              {isMuted || !audioUnlocked ? copy.audioOffLabel : copy.audioOnLabel}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}

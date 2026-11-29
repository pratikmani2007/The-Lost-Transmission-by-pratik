import {ArrowDown, ArrowRight, Radio} from 'lucide-react';
import {motion} from 'motion/react';
import type {TranslationBundle} from '../i18n/translations';
import {generateRandomLostPath} from '../utils/urlFormatter';

interface HomePageProps {
  copy: TranslationBundle['home'];
  footerNote: string;
  onUnlockAudio: () => void;
}

export function HomePage({copy, footerNote, onUnlockAudio}: HomePageProps) {
  const handleEnterLostFrequency = () => {
    onUnlockAudio();
    const targetPath = generateRandomLostPath('/');
    // Real browser navigation so the server returns genuine HTTP 404
    window.location.assign(targetPath);
  };

  const chapters = [
    {
      label: copy.chapters.archiveLabel,
      title: copy.chapters.archiveTitle,
      body: copy.chapters.archiveBody,
      detail: copy.chapters.archiveDetail,
    },
    {
      label: copy.chapters.abandonmentLabel,
      title: copy.chapters.abandonmentTitle,
      body: copy.chapters.abandonmentBody,
      detail: copy.chapters.abandonmentDetail,
    },
    {
      label: copy.chapters.anomalyLabel,
      title: copy.chapters.anomalyTitle,
      body: copy.chapters.anomalyBody,
      detail: copy.chapters.anomalyDetail,
    },
  ];

  return (
    <main id="main-content" className="relative z-20 w-full">
      {/* Cinematic Opening Section */}
      <section className="mx-auto flex min-h-[calc(100svh-68px)] w-full max-w-5xl flex-col justify-center px-4 py-14 sm:px-8 sm:py-20">
        <div className="max-w-2xl">
          <p className="font-mono-tech text-xs sm:text-[13px] tracking-[0.2em] text-red-400/90 uppercase">
            {copy.kicker}
          </p>

          <h1 className="mt-4 font-display text-[clamp(2.2rem,7.2vw,4.5rem)] font-semibold leading-[1.08] tracking-[0.06em] text-[#f3f5fa]">
            THE LAST TRANSMISSION
          </h1>

          <p className="mt-6 text-lg sm:text-xl md:text-2xl font-normal leading-relaxed text-[#dbe1ee] max-w-[38ch]">
            {copy.openingLine}
          </p>

          <p className="mt-5 text-[15px] sm:text-base leading-[1.75] text-slate-300/90 max-w-[60ch]">
            {copy.introParagraph}
          </p>

          <div className="mt-9 flex flex-col sm:flex-row sm:items-center gap-4">
            <button
              type="button"
              onClick={handleEnterLostFrequency}
              className="min-h-[48px] inline-flex items-center justify-center gap-2.5 rounded-lg bg-[#991b1b] px-6 py-3 text-sm font-medium text-white hover:bg-[#b91c1c] active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap"
            >
              <Radio className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{copy.enterLostCta}</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>

            <a
              href="#station-archive"
              className="min-h-[44px] inline-flex items-center gap-2 px-2 py-2 text-sm text-slate-300 hover:text-white transition-colors"
            >
              <span>{copy.scrollCue}</span>
              <ArrowDown className="w-4 h-4 shrink-0 text-slate-400" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Gradual Scrolling Story Chapters */}
      <section
        id="station-archive"
        className="mx-auto w-full max-w-5xl px-4 py-16 sm:px-8 sm:py-24"
      >
        <div className="divide-y divide-white/10 border-t border-b border-white/10">
          {chapters.map((chapter, index) => (
            <motion.article
              key={chapter.label}
              initial={{opacity: 0, y: 18}}
              whileInView={{opacity: 1, y: 0}}
              viewport={{once: true, amount: 0.25}}
              transition={{duration: 0.55, delay: index * 0.05, ease: [0.16, 1, 0.3, 1]}}
              className="grid grid-cols-1 gap-4 py-12 sm:py-16 md:grid-cols-12 md:gap-10"
            >
              <div className="md:col-span-4">
                <p className="font-mono-tech text-xs tracking-[0.16em] text-red-400/85">
                  {chapter.label}
                </p>
                <h2 className="mt-2.5 font-display text-xl sm:text-2xl font-medium leading-snug text-[#f1f4fa]">
                  {chapter.title}
                </h2>
              </div>

              <div className="md:col-span-8 space-y-4">
                <p className="text-[15px] sm:text-base leading-[1.78] text-slate-200/92 max-w-[65ch]">
                  {chapter.body}
                </p>
                <p className="text-sm sm:text-[15px] leading-[1.75] text-slate-400 max-w-[65ch]">
                  {chapter.detail}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* Visual Transition Toward the Abandoned Tower & Lost Signal */}
      <section className="mx-auto w-full max-w-5xl px-4 pt-10 pb-24 sm:px-8 sm:pb-32">
        <motion.div
          initial={{opacity: 0, y: 18}}
          whileInView={{opacity: 1, y: 0}}
          viewport={{once: true, amount: 0.3}}
          transition={{duration: 0.6, ease: [0.16, 1, 0.3, 1]}}
          className="rounded-xl border border-white/10 bg-[#090e1a]/72 px-6 py-10 sm:px-10 sm:py-14 backdrop-blur-sm"
        >
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#f3f5fa]">
              {copy.closingTitle}
            </h2>
            <p className="mt-4 text-[15px] sm:text-base leading-[1.75] text-slate-300">
              {copy.closingBody}
            </p>

            <div className="mt-8 flex flex-col items-start gap-3">
              <button
                type="button"
                onClick={handleEnterLostFrequency}
                className="min-h-[48px] inline-flex items-center justify-center gap-2.5 rounded-lg border border-red-800/70 bg-[#881616]/90 px-6 py-3 text-sm font-medium text-white hover:bg-[#a61c1c] transition-colors cursor-pointer"
              >
                <span>{copy.closingAction}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
              <p className="text-xs sm:text-[13px] text-slate-400">
                {copy.closingHint}
              </p>
            </div>
          </div>
        </motion.div>
      </section>

      <footer className="mx-auto w-full max-w-5xl border-t border-white/[0.08] px-4 py-8 sm:px-8 pb-safe">
        <p className="font-mono-tech text-xs text-slate-500">
          {footerNote}
        </p>
      </footer>
    </main>
  );
}

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, CalendarCheck, ChevronLeft, ChevronRight, Globe2, ShieldCheck } from 'lucide-react';
import { RoutePath, SectorCategory } from '../data/company';
import { HERO_SLIDES, Language, UI_COPY } from '../data/translations';
import { DynamicSiteConfig } from '../services/firestoreService';

interface DynamicHeroSliderProps {
  lang: Language;
  onLangChange: (lang: Language) => void;
  siteConfig: DynamicSiteConfig;
  onOpenDocket: (prefill?: { sector?: Exclude<SectorCategory, 'all'>; projectTitle?: string }) => void;
  onNavigate: (path: RoutePath) => void;
  onExploreSector: (sector: SectorCategory) => void;
}

export const DynamicHeroSlider: React.FC<DynamicHeroSliderProps> = ({
  lang,
  onLangChange,
  siteConfig,
  onOpenDocket,
  onNavigate,
  onExploreSector,
}) => {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const slide = HERO_SLIDES[index];
  const copy = UI_COPY[lang];
  const announcement = lang === 'hi' ? siteConfig.announcementHi : siteConfig.announcementEn;

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6800);
    return () => window.clearInterval(timer);
  }, [paused]);

  const handlePrev = () => {
    setIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative bg-[#08152E] text-white overflow-hidden"
    >
      {/* Live Announcement & Language Utility Strip (inside Hero, keeping Header strictly 3-zone) */}
      <div className="relative z-20 border-b border-white/10 bg-[#071126]/85 backdrop-blur-xs">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 text-slate-200 min-w-0">
            <ShieldCheck className="w-4 h-4 text-amber-300 shrink-0" />
            <span className="truncate">{announcement}</span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('/compliance')}
              className="hidden sm:inline-flex items-center text-slate-300 hover:text-white underline-offset-4 hover:underline cursor-pointer whitespace-nowrap"
            >
              CIN: U41001UP2025PLC232765
            </button>
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex items-center rounded-md border border-white/20 bg-white/5 p-0.5"
            >
              <button
                type="button"
                onClick={() => onLangChange('en')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded transition-colors cursor-pointer ${
                  lang === 'en' ? 'bg-white text-[#0B1C3D]' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Globe2 className="w-3 h-3" />
                EN
              </button>
              <button
                type="button"
                onClick={() => onLangChange('hi')}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded transition-colors cursor-pointer ${
                  lang === 'hi' ? 'bg-white text-[#0B1C3D]' : 'text-slate-300 hover:text-white'
                }`}
              >
                हिंदी
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Bleed Architectural Background Image with Crossfade */}
      <div className="relative min-h-[540px] sm:min-h-[590px] lg:min-h-[620px] flex items-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.image}
            initial={{ opacity: 0.25, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.15 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="absolute inset-0"
          >
            <img
              src={slide.image}
              alt={slide.alt}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#071329]/92 via-[#091A38]/76 to-[#091A38]/40" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#071329]/80 via-transparent to-transparent" />
          </motion.div>
        </AnimatePresence>

        {/* Foreground Content */}
        <div className="relative z-10 w-full max-w-[1200px] mx-auto px-5 sm:px-8 py-14 sm:py-16 lg:py-20">
          <div className="max-w-3xl space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={`copy-${index}-${lang}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.38, ease: 'easeOut' }}
                className="space-y-5"
              >
                <p className="text-xs sm:text-sm font-medium text-amber-300 tracking-[0.02em]">
                  {lang === 'hi' ? slide.kickerHi : slide.kickerEn}
                </p>

                <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-bold tracking-tight text-white leading-[1.1] text-balance">
                  {lang === 'hi' ? slide.titleHi : slide.titleEn}
                </h1>

                <p className="text-sm sm:text-base lg:text-lg text-slate-200 leading-relaxed max-w-2xl">
                  {lang === 'hi' ? slide.subHi : slide.subEn}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Primary & Secondary Actions */}
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onOpenDocket({ sector: slide.ctaSector })}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#0B1C3D] bg-amber-300 hover:bg-amber-200 rounded-md transition-colors cursor-pointer whitespace-nowrap shadow-sm"
              >
                <CalendarCheck className="w-4 h-4" />
                {copy.heroCtaPrimary}
              </button>

              <button
                type="button"
                onClick={() => onExploreSector(slide.ctaSector)}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-white/12 hover:bg-white/20 border border-white/25 rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                {copy.heroCtaSecondary}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Slide Controls Bar */}
          <div className="mt-12 pt-6 border-t border-white/15 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono font-semibold text-amber-300 tabular-nums">
                0{index + 1} / 0{HERO_SLIDES.length}
              </span>
              <div className="flex items-center gap-2">
                {HERO_SLIDES.map((item, idx) => (
                  <button
                    key={item.ctaSector}
                    type="button"
                    onClick={() => setIndex(idx)}
                    aria-label={`View slide ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === index ? 'w-10 bg-amber-300' : 'w-4 bg-white/30 hover:bg-white/55'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous hero slide"
                className="p-2 rounded-md border border-white/20 bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next hero slide"
                className="p-2 rounded-md border border-white/20 bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, School, Coins, Target } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { useIsDesktop } from '../hooks/useIsDesktop';
import { ChildrenMemoryPhoto, getChildrenMemories, getChildrenMemoryImages, subscribeChildrenMemories } from '../childrenGalleryStore';
import { billboardMonthKey, selectMonthlyBillboard } from '../monthlyBillboard';
import { adaptiveMaxWidth, getImageAspectRatio } from '../imageLayout';
import SmartImage from './SmartImage';

interface HeroProps {
  totalRaised: number;
  totalTarget: number;
  donorCount: number;
  onNavigateToDonate: () => void;
  onNavigateToChildren: () => void;
  onNavigateToSchoolBuild: () => void;
  onNavigateToRenovation: () => void;
  onNavigateToTrust: () => void;
}

export default function Hero({
  totalRaised,
  totalTarget,
  donorCount,
  onNavigateToDonate,
  onNavigateToChildren,
  onNavigateToSchoolBuild,
  onNavigateToRenovation,
  onNavigateToTrust,
}: HeroProps) {
  const { t, language } = useLanguage();
  const isDesktop = useIsDesktop();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [slideRatios, setSlideRatios] = useState<Record<string, number>>({});

  const recordSlideRatio = (key: string, event: React.SyntheticEvent<HTMLImageElement>) => {
    const { naturalWidth, naturalHeight } = event.currentTarget;
    if (naturalWidth <= 0 || naturalHeight <= 0) return;
    const nextRatio = naturalWidth / naturalHeight;
    setSlideRatios((prev) =>
      Math.abs((prev[key] || 0) - nextRatio) < 0.0001 ? prev : { ...prev, [key]: nextRatio }
    );
  };

  // The billboard shows only photos from Our Memories (Memory Hub).
  const [childrenMemories, setChildrenMemories] = useState<ChildrenMemoryPhoto[]>(() => getChildrenMemories());
  useEffect(() => {
    return subscribeChildrenMemories(() => setChildrenMemories(getChildrenMemories()));
  }, []);

  // Refresh the automatic monthly selection when the Ethiopian month rolls over,
  // even if the page stays open in a browser tab.
  const [billboardDate, setBillboardDate] = useState(() => new Date());
  useEffect(() => {
    const refreshMonth = () => {
      const now = new Date();
      setBillboardDate((prev) => (billboardMonthKey(prev) === billboardMonthKey(now) ? prev : now));
    };
    const timer = window.setInterval(refreshMonth, 60 * 60 * 1000);
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') refreshMonth();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  const billboardCandidates = useMemo(() => {
    return childrenMemories.flatMap((m) => {
      if (m.video) return [];
      return getChildrenMemoryImages(m).map((image, index) => ({
        id: `memory-${m.id}-${index}`,
        image,
        title: m.title,
        category: m.event || 'Our Memories',
        meta: m.imageMeta?.[index],
      }));
    });
  }, [childrenMemories]);

  const billboardPhotos = useMemo(() => {
    return selectMonthlyBillboard(billboardCandidates, billboardDate).map((m) => ({
      id: m.id,
      url: m.image,
      caption: m.title,
      category: m.category,
      meta: m.meta,
    }));
  }, [billboardCandidates, billboardDate]);

  const activePhoto = billboardPhotos[currentSlide] ?? billboardPhotos[0];
  const activeRatio = activePhoto
    ? getImageAspectRatio(activePhoto.meta) ?? slideRatios[activePhoto.id]
    : undefined;
  const mobileStageMaxWidth = adaptiveMaxWidth(activeRatio, '52vh');
  const desktopStageMaxWidth = adaptiveMaxWidth(activeRatio, '58vh');
  const compactOverlay = activeRatio !== undefined && activeRatio > 2.2;

  // Keep the active slide valid when memories are added or removed
  useEffect(() => {
    if (billboardPhotos.length > 0) {
      setCurrentSlide((prev) => Math.min(prev, billboardPhotos.length - 1));
    }
  }, [billboardPhotos.length]);

  // Auto recycle every 4 seconds on every screen size.
  useEffect(() => {
    if (billboardPhotos.length < 2) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % billboardPhotos.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [billboardPhotos.length]);

  const pillarButtons = [
    { num: '01', onClick: onNavigateToChildren, icon: Heart, color: 'pink', label: t('cause1.title') },
    { num: '02', onClick: onNavigateToSchoolBuild, icon: School, color: 'indigo', label: t('cause2.title') },
    { num: '03', onClick: onNavigateToRenovation, icon: Coins, color: 'amber', label: t('cause3.title') },
  ];

  return (
    <section className="relative bg-gradient-to-b from-slate-50 to-white overflow-hidden border-b border-slate-200/60" id="home">
      {/* Decorative gradients */}
      <div className="sm:hidden absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-indigo-100/60 via-white to-transparent pointer-events-none" aria-hidden="true" />
      <div className="hidden sm:block absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-100/40 rounded-full blur-3xl pointer-events-none -mr-40 -mt-40" aria-hidden="true" />
      <div className="hidden sm:block absolute bottom-0 left-0 w-[400px] h-[400px] bg-amber-100/30 rounded-full blur-3xl pointer-events-none -ml-40 -mb-40" aria-hidden="true" />

      <div className="container-app relative z-10 pt-4 sm:pt-10 pb-10 sm:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 lg:gap-14 items-center">

          {/* Text Content */}
          <motion.div
            className={`${billboardPhotos.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12 max-w-3xl'} space-y-5 sm:space-y-8 text-center lg:text-left order-2 lg:order-1`}
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* Main Headline */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[56px] font-extrabold leading-[1.15] sm:leading-[1.08] text-slate-900">
              {language === 'am' ? (
                <>በኢትዮጵያ ለሚነሱ <span className="text-indigo-600">የክርስቶስ ወታደሮች</span> እና ህፃናት እንክብካቤ ኢንቨስት እናድርግ</>
              ) : (
                <>Invest in Raising <span className="text-indigo-600">Soldiers of Christ</span> &amp; Caring for Our Children</>
              )}
            </h1>

            {/* Supporting Copy */}
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto lg:mx-0 font-normal">
              {t('hero.subtitle')}
            </p>

            {/* Mobile billboard — gives phones a warm photo moment without changing desktop */}
            {!isDesktop && activePhoto && (
              <div className="mx-auto w-full max-w-md">
                <div
                  className="relative mx-auto w-full transition-[max-width] duration-500 ease-out"
                  style={mobileStageMaxWidth ? { maxWidth: mobileStageMaxWidth } : undefined}
                >
                  <div className="relative w-full overflow-hidden rounded-3xl border-2 border-slate-900 bg-white shadow-xl">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={`mobile-${currentSlide}`}
                        initial={{ opacity: 0, scale: 1.05 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.6, ease: 'easeOut' }}
                        className="relative w-full"
                      >
                        <SmartImage
                          src={activePhoto.url}
                          alt={activePhoto.caption}
                          meta={activePhoto.meta}
                          priority={currentSlide === 0}
                          sizes="(min-width: 768px) 28rem, 92vw"
                          wrapperClassName="!w-full"
                          onLoad={(event) => recordSlideRatio(activePhoto.id, event)}
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/10 to-transparent pointer-events-none" aria-hidden="true" />
                        <div className={`absolute ${compactOverlay ? 'top-2 right-2 text-[9px] px-2 py-0.5' : 'top-3 right-3 text-[10px] px-2.5 py-1'} bg-slate-950/70 backdrop-blur-md text-white font-bold rounded-full border border-white/20 tabular-nums`}>
                          {currentSlide + 1} / {billboardPhotos.length}
                        </div>
                        <div className={`absolute ${compactOverlay ? 'bottom-2 left-2 right-2 space-y-1' : 'bottom-3 left-3 right-3 space-y-1.5'} text-left`}>
                          <span className={`inline-block ${compactOverlay ? 'px-1.5 py-0.5 text-[8px]' : 'px-2 py-0.5 text-[9px]'} rounded-md bg-indigo-500/85 text-white font-extrabold uppercase tracking-widest`}>
                            {activePhoto.category}
                          </span>
                          <p className={`text-white font-bold leading-snug line-clamp-2 drop-shadow ${compactOverlay ? 'text-xs' : 'text-sm'}`}>
                            {activePhoto.caption}
                          </p>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            )}

            {/* Quick 3 Pillar Category Selector Buttons */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {pillarButtons.map(({ num, onClick, icon: Icon, color, label }) => (
                <button
                  key={label}
                  onClick={onClick}
                  className={`flex flex-col sm:flex-row items-center text-center sm:text-left gap-1.5 sm:gap-3 rounded-2xl bg-white border border-slate-200 text-slate-800 px-2 sm:pl-3 sm:pr-4 py-2.5 sm:py-3 shadow-card hover:shadow-card-hover transition-all ${
                    color === 'pink' ? 'hover:border-pink-300 hover:bg-pink-50' :
                    color === 'indigo' ? 'hover:border-indigo-300 hover:bg-indigo-50' :
                    'hover:border-amber-300 hover:bg-amber-50'
                  }`}
                >
                  <span
                    className={`inline-flex items-center justify-center gap-1.5 h-8 min-w-8 px-2 sm:h-9 sm:min-w-9 sm:px-2.5 rounded-xl shrink-0 ${
                      color === 'pink' ? 'bg-pink-50 text-pink-600' :
                      color === 'indigo' ? 'bg-indigo-50 text-indigo-600' :
                      'bg-amber-50 text-amber-600'
                    }`}
                  >
                    <span className="text-[10px] sm:text-[11px] font-black tracking-widest">{num}</span>
                    <Icon
                      className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${
                        color === 'pink' ? 'text-pink-500 fill-pink-500' :
                        color === 'indigo' ? 'text-indigo-600' :
                        'text-amber-500'
                      }`}
                      aria-hidden="true"
                    />
                  </span>
                  <span className="flex-1 min-w-0 text-[11px] sm:text-[13px] font-bold leading-tight sm:leading-snug">{label}</span>
                </button>
              ))}
            </div>

            {/* Main Action CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4 pt-2">
              <button
                onClick={onNavigateToDonate}
                className="btn btn-lg btn-primary w-full sm:w-auto rounded-full px-5 sm:px-10 whitespace-normal sm:whitespace-nowrap"
                id="btn-hero-donate"
              >
                {language === 'am' ? 'ዘርዎን ይዝሩ / አሁኑኑ ይለግሱ' : 'Donate Now'}
              </button>
              <button
                onClick={onNavigateToTrust}
                className="btn btn-lg btn-secondary w-full sm:w-auto rounded-full px-5 sm:px-10 whitespace-normal sm:whitespace-nowrap"
                id="btn-hero-trust"
              >
                {language === 'am' ? 'የአገልግሎቱ ተጠያቂነትና አስተዳደር' : 'Ministry Accountability'}
              </button>
            </div>
          </motion.div>

          {/* Hero Digital Billboard Visual Block (desktop only - phones get a clean text-first hero) */}
          {isDesktop && activePhoto && (
          <motion.div
            className="lg:col-span-5 relative order-1 lg:order-2"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="relative mx-auto w-full max-w-md lg:max-w-none">
              <div
                className="relative mx-auto w-full transition-[max-width] duration-500 ease-out"
                style={desktopStageMaxWidth ? { maxWidth: desktopStageMaxWidth } : undefined}
              >
                <div className="relative w-full overflow-hidden rounded-[32px] border-4 border-slate-900 shadow-2xl bg-white group">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentSlide}
                      initial={{ opacity: 0, scale: 1.06 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.7, ease: 'easeOut' }}
                      className="relative w-full"
                    >
                      <SmartImage
                        src={activePhoto.url}
                        alt={activePhoto.caption}
                        meta={activePhoto.meta}
                        priority={currentSlide === 0}
                        sizes="(min-width: 1024px) 40vw, 28rem"
                        wrapperClassName="!w-full"
                        onLoad={(event) => recordSlideRatio(activePhoto.id, event)}
                        referrerPolicy="no-referrer"
                      />

                      {/* Gradient Vignette Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-slate-950/30 pointer-events-none" aria-hidden="true" />

                      {/* Bottom Caption Glassmorphism Box */}
                      <div className={`absolute text-white bg-slate-900/80 backdrop-blur-md border border-white/15 shadow-xl ${compactOverlay ? 'bottom-2.5 left-2.5 right-2.5 p-2.5 rounded-xl space-y-1.5' : 'bottom-4 left-4 right-4 p-4 rounded-2xl space-y-3'}`}>
                        <div className="flex gap-1.5 w-full" aria-hidden="true">
                          {billboardPhotos.map((_, idx) => (
                            <div key={idx} className={`${compactOverlay ? 'h-1' : 'h-1.5'} min-w-2 rounded-full bg-white/20 flex-1 overflow-hidden`}>
                              {idx === currentSlide && (
                                <motion.div
                                  className="h-full bg-indigo-500 rounded-full"
                                  initial={{ width: '0%' }}
                                  animate={{ width: '100%' }}
                                  transition={{ duration: 4, ease: 'linear' }}
                                />
                              )}
                              {idx < currentSlide && <div className="h-full bg-indigo-400/80 rounded-full w-full" />}
                            </div>
                          ))}
                        </div>

                        <div className={`flex items-center justify-between gap-3 ${compactOverlay ? 'pt-0' : 'pt-0.5'}`}>
                          <div className={`${compactOverlay ? 'space-y-0.5' : 'space-y-1'} min-w-0 max-w-[80%]`}>
                            <span className={`inline-block ${compactOverlay ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-1 text-[10px]'} rounded-md bg-indigo-500/20 text-indigo-300 font-extrabold uppercase tracking-widest border border-indigo-400/30`}>
                              {activePhoto.category}
                            </span>
                            <p className={`text-white font-bold truncate ${compactOverlay ? 'text-xs' : 'text-sm sm:text-base'}`}>
                              {activePhoto.caption}
                            </p>
                          </div>
                          <div className="text-right shrink-0" aria-hidden="true">
                            <span className={`${compactOverlay ? 'text-[10px]' : 'text-xs'} text-slate-400 font-mono font-bold block`}>
                              {String(currentSlide + 1).padStart(2, '0')} / {String(billboardPhotos.length).padStart(2, '0')}
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Clean numeric counters sticker */}
                <div className="absolute top-3 right-3 lg:-top-3 lg:-right-3 z-10 bg-indigo-600 text-white px-4 py-3.5 rounded-2xl shadow-xl flex flex-col items-center justify-center text-center rotate-3 border-2 border-white pointer-events-none" aria-hidden="true">
                  <Target className="w-5 h-5 text-amber-300 mb-1" />
                  <span className="text-xl font-extrabold leading-none">100%</span>
                  <span className="text-[10px] uppercase tracking-wider font-bold mt-1 text-indigo-100">
                    {language === 'am' ? 'የመንግሥቱ ዓላማ' : 'Kingdom Purpose'}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
          )}

        </div>

      </div>
    </section>
  );
}

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, School, Coins } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { useIsDesktop } from '../hooks/useIsDesktop';
import { ChildrenMemoryPhoto, getChildrenMemories, getChildrenMemoryImages, subscribeChildrenMemories } from '../childrenGalleryStore';
import { billboardDayKey, selectDailyBillboard } from '../monthlyBillboard';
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

  // The billboard shows only photos from Our Memories (Memory Hub).
  const [childrenMemories, setChildrenMemories] = useState<ChildrenMemoryPhoto[]>(() => getChildrenMemories());
  useEffect(() => {
    return subscribeChildrenMemories(() => setChildrenMemories(getChildrenMemories()));
  }, []);

  // Refresh the automatic daily selection when the day rolls over,
  // even if the page stays open in a browser tab.
  const [billboardDate, setBillboardDate] = useState(() => new Date());
  useEffect(() => {
    const refreshDay = () => {
      const now = new Date();
      setBillboardDate((prev) => (billboardDayKey(prev) === billboardDayKey(now) ? prev : now));
    };
    const timer = window.setInterval(refreshDay, 60 * 60 * 1000);
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') refreshDay();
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
    return selectDailyBillboard(billboardCandidates, billboardDate).map((m) => ({
      id: m.id,
      url: m.image,
      caption: m.title,
      category: m.category,
      meta: m.meta,
    }));
  }, [billboardCandidates, billboardDate]);

  const activePhoto = billboardPhotos[currentSlide] ?? billboardPhotos[0];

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
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border-2 border-slate-900 bg-slate-100 shadow-xl">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`mobile-${currentSlide}`}
                      initial={{ opacity: 0, scale: 1.05 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.6, ease: 'easeOut' }}
                      className="absolute inset-0"
                    >
                      <SmartImage
                        src={activePhoto.url}
                        alt={activePhoto.caption}
                        meta={activePhoto.meta}
                        fill
                        fit="cover"
                        position="top"
                        priority={currentSlide === 0}
                        sizes="(min-width: 768px) 28rem, 92vw"
                        referrerPolicy="no-referrer"
                      />
                    </motion.div>
                  </AnimatePresence>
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
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[32px] border-4 border-slate-900 shadow-2xl bg-slate-100 group">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentSlide}
                    initial={{ opacity: 0, scale: 1.06 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.7, ease: 'easeOut' }}
                    className="absolute inset-0"
                  >
                    <SmartImage
                      src={activePhoto.url}
                      alt={activePhoto.caption}
                      meta={activePhoto.meta}
                      fill
                      fit="cover"
                      position="top"
                      priority={currentSlide === 0}
                      sizes="(min-width: 1024px) 40vw, 28rem"
                      referrerPolicy="no-referrer"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
          )}

        </div>

      </div>
    </section>
  );
}

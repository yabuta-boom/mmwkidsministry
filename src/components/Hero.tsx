import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { sundaySchoolHeroImg, ethiopiaKidsLearning, ethiopiaKidsMeals, ethiopiaKidsChoir, christianSchoolImg, ethiopiaKidsClass, africaKidsSchool, childrenLearningClass, kidsReading, schoolKidsSmiling, childrenJoy, notebookWriting, africanChildren } from '../data';
import { Heart, School, Coins, Target } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { useIsDesktop } from '../hooks/useIsDesktop';
import { MemoryPhotoItem, getMemories, subscribe } from '../memoryStore';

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

  // The billboard shows OUR Memory Hub photos directly (admin-uploaded memories).
  // We subscribe to the shared memory store so new uploads appear on the hero instantly.
  const [hubMemories, setHubMemories] = useState<MemoryPhotoItem[]>(() => getMemories());
  useEffect(() => {
    return subscribe(() => setHubMemories(getMemories()));
  }, []);

  // Fallback slides are only used while the Memory Hub has no photos at all.
  const fallbackBillboard = useMemo(
    () => [
      { url: ethiopiaKidsLearning, caption: language === 'am' ? 'ለአዲሶች የተዘጋጁ ደብተሮችና እስክሪብቶዎች' : 'Eager Eyes & New Notebooks', category: 'Education' },
      { url: sundaySchoolHeroImg, caption: language === 'am' ? 'የመጀመሪያ ክፍል የማንበብና የፊደል ትምህርት' : 'First Grade Reading Circle', category: 'Education' },
      { url: ethiopiaKidsMeals, caption: language === 'am' ? 'የእሁድ በረከት ፕሮቲን የበለፀገ ምሳ' : 'The Sunday High-Protein Feast', category: 'Nutrition' },
      { url: ethiopiaKidsChoir, caption: language === 'am' ? 'የህፃናት መዘምራን የምስጋናና የደስታ ጊዜ' : 'Unconditional Choir Celebrations', category: 'Worship' },
      { url: christianSchoolImg, caption: language === 'am' ? 'የክርስቶስ ትምህርት ቤት ግንባታ' : 'Building the Kingdom Academy', category: 'Construction' },
      { url: ethiopiaKidsClass, caption: language === 'am' ? 'የትምህርት ክፍል ትምህርት' : 'Learning Together in Class', category: 'Education' },
      { url: africaKidsSchool, caption: language === 'am' ? 'ወደ ትምህርት ቤት በደስታ' : 'Joyful Walk to School', category: 'Education' },
      { url: childrenLearningClass, caption: language === 'am' ? 'አብረው እየተማሩ' : 'Focused Group Learning', category: 'Education' },
      { url: kidsReading, caption: language === 'am' ? 'መጻሕፍት በማንበብ' : 'Reading Storybooks', category: 'Education' },
      { url: schoolKidsSmiling, caption: language === 'am' ? 'ተማሪዎች በፈገግታ' : 'Smiling Students & Teachers', category: 'Community' },
      { url: childrenJoy, caption: language === 'am' ? 'የልጆች ደስታ' : 'Children Full of Joy', category: 'Community' },
      { url: notebookWriting, caption: language === 'am' ? 'ጽሑፍ እየጻፉ' : 'Writing Practice', category: 'Education' },
      { url: africanChildren, caption: language === 'am' ? 'የተስፋ ልጆች' : 'Children of Hope', category: 'Community' },
    ],
    [language]
  );

  // Billboard slides = the admin-selected Memory Hub photos (TV icon in the admin gallery).
  // When nothing is selected, we fall back to the default memory hub photos so the
  // billboard never goes blank. Selected photos repeat around and around in the cycle.
  const billboardPhotos = useMemo(() => {
    const selected = hubMemories.filter((m) => m.image && m.billboard);
    const hubPhotos = selected.length > 0 ? selected : hubMemories.filter((m) => m.image);
    if (hubPhotos.length === 0) return fallbackBillboard;
    return hubPhotos.map((m) => ({
      url: m.image,
      caption: m.title,
      category: m.category,
    }));
  }, [hubMemories, fallbackBillboard]);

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
            className="lg:col-span-7 space-y-5 sm:space-y-8 text-center lg:text-left order-2 lg:order-1"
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
            {!isDesktop && billboardPhotos.length > 0 && (
              <div className="relative mx-auto w-full max-w-md rounded-3xl overflow-hidden border-2 border-slate-900 shadow-xl bg-slate-950 aspect-[16/10]">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={`mobile-${currentSlide}`}
                    src={billboardPhotos[currentSlide].url}
                    alt={billboardPhotos[currentSlide].caption}
                    initial={{ opacity: 0, scale: 1.05 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    className="w-full h-full object-cover absolute inset-0"
                    referrerPolicy="no-referrer"
                  />
                </AnimatePresence>
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/10 to-transparent pointer-events-none" aria-hidden="true" />
                <div className="absolute top-3 right-3 bg-slate-950/70 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1 rounded-full border border-white/20 tabular-nums">
                  {currentSlide + 1} / {billboardPhotos.length}
                </div>
                <div className="absolute bottom-3 left-3 right-3 text-left space-y-1.5">
                  <span className="inline-block px-2 py-0.5 rounded-md bg-indigo-500/85 text-white text-[9px] font-extrabold uppercase tracking-widest">
                    {billboardPhotos[currentSlide].category}
                  </span>
                  <p className="text-white font-bold text-sm leading-snug line-clamp-2 drop-shadow">
                    {billboardPhotos[currentSlide].caption}
                  </p>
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
          {isDesktop && (
          <motion.div
            className="lg:col-span-5 relative order-1 lg:order-2"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="relative mx-auto max-w-md lg:max-w-none rounded-[32px] overflow-hidden border-4 border-slate-900 shadow-2xl bg-slate-950 aspect-[4/3] sm:aspect-square flex items-center justify-center group">
              <AnimatePresence mode="wait">
                <motion.img
                  key={currentSlide}
                  src={billboardPhotos[currentSlide].url}
                  alt={billboardPhotos[currentSlide].caption}
                  initial={{ opacity: 0, scale: 1.06 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.7, ease: 'easeOut' }}
                  className="w-full h-full object-cover absolute inset-0"
                  referrerPolicy="no-referrer"
                />
              </AnimatePresence>

              {/* Gradient Vignette Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-slate-950/30 pointer-events-none" aria-hidden="true" />

              {/* Bottom Caption Glassmorphism Box */}
              <div className="absolute bottom-4 left-4 right-4 text-white bg-slate-900/80 backdrop-blur-md p-4 rounded-2xl border border-white/15 space-y-3 shadow-xl">
                <div className="flex gap-1.5 w-full" aria-hidden="true">
                  {billboardPhotos.map((_, idx) => (
                    <div key={idx} className="min-w-2 h-1.5 rounded-full bg-white/20 flex-1 overflow-hidden">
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

                <div className="flex items-center justify-between gap-3 pt-0.5">
                  <div className="space-y-1 min-w-0 max-w-[80%]">
                    <span className="inline-block px-2 py-1 rounded-md bg-indigo-500/20 text-indigo-300 text-[10px] font-extrabold uppercase tracking-widest border border-indigo-400/30">
                      {billboardPhotos[currentSlide].category}
                    </span>
                    <p className="text-white font-bold text-sm sm:text-base truncate">
                      {billboardPhotos[currentSlide].caption}
                    </p>
                  </div>
                  <div className="text-right shrink-0" aria-hidden="true">
                    <span className="text-xs text-slate-400 font-mono font-bold block">
                      {String(currentSlide + 1).padStart(2, '0')} / {String(billboardPhotos.length).padStart(2, '0')}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Clean numeric counters sticker */}
            <div className="absolute top-3 right-3 lg:-top-3 lg:-right-3 bg-indigo-600 text-white px-4 py-3.5 rounded-2xl shadow-xl flex flex-col items-center justify-center text-center rotate-3 border-2 border-white pointer-events-none" aria-hidden="true">
              <Target className="w-5 h-5 text-amber-300 mb-1" />
              <span className="text-xl font-extrabold leading-none">100%</span>
              <span className="text-[10px] uppercase tracking-wider font-bold mt-1 text-indigo-100">
                {language === 'am' ? 'የመንግሥቱ ዓላማ' : 'Kingdom Purpose'}
              </span>
            </div>
          </motion.div>
          )}

        </div>

      </div>
    </section>
  );
}

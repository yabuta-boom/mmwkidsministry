import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChildProfile } from '../types';
import { BookOpen, Sparkles, Search, GraduationCap, HeartHandshake, X, ToyBrick, ChevronLeft, ChevronRight } from 'lucide-react';
import { ethiopiaKidsLearning, ethiopiaKidsMeals, ethiopiaKidsChoir } from '../data';
import { useLanguage } from '../LanguageContext';
import { useLockBodyScroll } from '../hooks/useLockBodyScroll';
import { rotateByDay } from '../rotateUtils';
import { CLASS_GROUPS, classGroupOf } from '../ageGroups';

interface OurChildrenPageProps {
  childrenList: ChildProfile[];
}

export default function OurChildrenPage({ childrenList }: OurChildrenPageProps) {
  const { t, language } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedChild, setSelectedChild] = useState<ChildProfile | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const PER_PAGE = 6;
  useLockBodyScroll(!!selectedChild);

  const categories = ['All', ...CLASS_GROUPS.map((g) => g.id)];

  const getCategoryLabel = (cat: string) => {
    if (cat === 'All') return t('children.filter.all');
    if (cat === 'g1') return t('children.filter.preschool');
    if (cat === 'g2') return t('children.filter.elementary');
    if (cat === 'g3') return t('children.filter.youth');
    return cat;
  };

  const filteredChildren = (childrenList || []).filter((child) => {
    if (!child) return false;
    const ageGroup = classGroupOf(child.age);
    const matchesCategory = selectedCategory === 'All' || (ageGroup !== null && ageGroup.id === selectedCategory);
    const searchLower = (searchTerm || '').toLowerCase();
    const matchesSearch =
      (child.name || '').toLowerCase().includes(searchLower) ||
      (child.dream || '').toLowerCase().includes(searchLower) ||
      (child.grade || '').toLowerCase().includes(searchLower) ||
      (child.favoriteVerse || '').toLowerCase().includes(searchLower);
    return matchesCategory && matchesSearch;
  });

  const rotatedChildren = rotateByDay(filteredChildren);
  const totalPages = Math.max(1, Math.ceil(rotatedChildren.length / PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const pagedChildren = rotatedChildren.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE);

  const countInGroup = (id: string) => (childrenList || []).filter((c) => classGroupOf(c?.age)?.id === id).length;

  const getCategoryIcon = (cat?: string) => {
    if (cat === 'g1') return ToyBrick;
    if (cat === 'g2') return BookOpen;
    return HeartHandshake;
  };

  const getAvatarUrl = (child: ChildProfile) => {
    if (!child) return '';
    if (child.photoUrl && child.photoUrl.trim()) return child.photoUrl;
    const nameLower = (child.name || '').toLowerCase();
    if (nameLower.includes('yeab')) return ethiopiaKidsMeals;
    if (nameLower.includes('nathan')) return ethiopiaKidsLearning;
    if (nameLower.includes('eldana')) return ethiopiaKidsChoir;
    return `https://picsum.photos/seed/${child.avatarSeed || child.id}/500/500`;
  };

  // Show only the verse reference (e.g. "John 3:16") on the card; full verse is in the profile.
  const getVerseRef = (verse: string) => {
    const m = /^\s*((?:[1-3]\s+)?[A-Za-z\u1200-\u137F][A-Za-z\u1200-\u137F\s]*?\d+\s*[:፡]\s*\d+)/.exec(verse || '');
    return m ? m[1].replace(/\s+/g, ' ').trim() : verse;
  };

  // Default verse shown whenever the admin has not set a favourite verse for a child.
  const DEFAULT_VERSES = {
    en: 'Psalm 23:1 — "The LORD is my shepherd; I shall not want."',
    am: 'መዝሙር 23፡1 — «እግዚአብሔር እረኔ ነው፤ አይጐድለኝም»'
  };

  const childVerse = (child: ChildProfile) => {
    const raw = (language === 'am' && child.favoriteVerseAm ? child.favoriteVerseAm : child.favoriteVerse)?.trim();
    return raw || (language === 'am' ? DEFAULT_VERSES.am : DEFAULT_VERSES.en);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-pink-50/20 pt-6 pb-10 sm:py-14 px-4 sm:px-6 lg:px-8 text-left">
      <div className="max-w-7xl mx-auto space-y-10">

        {/* Page Header */}
        <div className="text-center max-w-3xl mx-auto space-y-5">
          <h1 className="text-2xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            {language === 'am' ? (
              <>የሰንበት ትምህርት ቤታችን <span className="text-pink-600">ህፃናትና የክፍል ተማሪዎች</span></>
            ) : (
              <>Meet Our Sunday School <span className="text-pink-600">Students &amp; Class Groups</span></>
            )}
          </h1>
          <p className="text-base text-slate-600 leading-relaxed font-normal">
            {t('children.subtitle')}
          </p>
        </div>

        {/* Class Age Group Summary Banner */}
        <div className="grid grid-cols-3 gap-2 sm:gap-6">
          {CLASS_GROUPS.map((g) => {
            const color = g.id === 'g1' ? 'pink' : g.id === 'g2' ? 'indigo' : 'amber';
            const Icon = getCategoryIcon(g.id);
            return (
              <div key={g.id} className={`card card-hover p-3 sm:p-6 flex flex-col items-center justify-center text-center gap-1.5 sm:gap-3 border min-h-0 sm:min-h-44 ${color === 'pink' ? 'border-pink-100' : color === 'indigo' ? 'border-indigo-100' : 'border-amber-100'}`}>
                <div className={`w-9 h-9 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0 ${color === 'pink' ? 'bg-pink-50 text-pink-600' : color === 'indigo' ? 'bg-indigo-50 text-indigo-600' : 'bg-amber-50 text-amber-600'}`}>
                  <Icon className="w-4 h-4 sm:w-7 sm:h-7" aria-hidden="true" />
                </div>
                <div className="space-y-0.5 sm:space-y-1">
                  <span className={`block text-[9px] sm:text-xs font-bold uppercase tracking-wide sm:tracking-wider ${color === 'pink' ? 'text-pink-600' : color === 'indigo' ? 'text-indigo-600' : 'text-amber-600'}`}>
                    {language === 'am' ? `ክፍል ${g.name}` : `Group ${g.name}`}
                  </span>
                  <h3 className="text-xs sm:text-lg font-black text-slate-900 leading-tight sm:leading-snug">
                    {language === 'am' ? `${g.min}-${g.max} ዓመት` : `${g.min}-${g.max} yrs`}
                  </h3>
                  <p className="text-[10px] sm:text-sm text-slate-500 font-medium">
                    {countInGroup(g.id)} {language === 'am' ? 'ተማሪ' : 'students'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Filter Controls & Search */}
        <div className="card p-4 sm:p-6 space-y-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              {categories.map((cat) => {
                const Icon = getCategoryIcon(cat);
                return (
                  <button
                    key={cat}
                    onClick={() => { setSelectedCategory(cat); setCurrentPage(1); }}
                    aria-pressed={selectedCategory === cat}
                    className={`btn btn-sm min-h-11 rounded-xl ${selectedCategory === cat ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                  >
                    {cat !== 'All' && <Icon className="w-4 h-4" aria-hidden="true" />}
                    {getCategoryLabel(cat)}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                placeholder={t('children.search')}
                className="input pl-10"
                aria-label={t('children.search')}
              />
            </div>
          </div>
        </div>

        {/* Children Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 lg:gap-8">
          {pagedChildren.map((child) => {
            const CategoryIcon = getCategoryIcon(classGroupOf(child.age)?.id);
            return (
              <motion.div
                key={child.id}
                layout
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="card card-hover overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  <div className="relative w-full aspect-square bg-slate-100 overflow-hidden">
                    <img
                      src={getAvatarUrl(child)}
                      alt={child.name}
                      className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-2 bg-gradient-to-t from-slate-950/40 to-transparent pointer-events-none" aria-hidden="true" />

                    <div className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-slate-950/80 backdrop-blur-md text-white text-[10px] sm:text-xs font-bold px-2 sm:px-3 py-1 sm:py-1.5 rounded-full border border-white/20 flex items-center gap-1 sm:gap-1.5">
                      <CategoryIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                      <span>{getCategoryLabel(classGroupOf(child.age)?.id ?? '')}</span>
                    </div>

                    <div className="absolute bottom-2 right-2 sm:bottom-3 sm:right-3 bg-pink-600 text-white text-[10px] sm:text-xs font-bold px-2 sm:px-3 py-1 sm:py-1.5 rounded-full shadow-md uppercase tracking-wide sm:tracking-wider">
                      {language === 'am' && child.gradeAm ? child.gradeAm : child.grade}
                    </div>
                  </div>

                  <div className="p-3 sm:p-6 space-y-2.5 sm:space-y-4">
                    {/* Name & Age */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-sm sm:text-xl font-black text-slate-900 tracking-tight truncate">{child.name}</h3>
                        <p className="text-[11px] sm:text-sm text-slate-500 font-semibold">
                          {t('children.age')} {child.age} {language === 'am' ? 'ዓመት' : 'years old'}
                        </p>
                      </div>
                    </div>

                    {/* Aspires To Be */}
                    <div className="rounded-xl sm:rounded-2xl bg-indigo-50/70 border border-indigo-100/80 p-2.5 sm:p-3.5 text-left">
                      <span className="text-[9px] sm:text-[11px] font-bold uppercase tracking-wide sm:tracking-wider text-indigo-600 flex items-center gap-1 sm:gap-1.5">
                        <GraduationCap className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-indigo-500" aria-hidden="true" />
                        {language === 'am' ? 'ህልም' : 'Aspires'}
                      </span>
                      <p className="text-[11px] sm:text-sm font-bold text-indigo-900 mt-0.5 sm:mt-1 leading-snug line-clamp-2">{language === 'am' && child.dreamAm ? child.dreamAm : child.dream}</p>
                    </div>

                    </div>
                </div>

                <div className="p-3 pt-0 sm:p-6 sm:pt-0 border-t border-slate-100 mt-2 sm:mt-4 flex justify-end">
                  <button
                    onClick={() => setSelectedChild(child)}
                    className="btn btn-sm min-h-11 btn-secondary rounded-xl text-[11px] sm:text-sm px-2 sm:px-3"
                  >
                    <BookOpen className="w-4 h-4" aria-hidden="true" /> {t('children.btn.view_story')}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>

        {filteredChildren.length === 0 && (
          <div className="text-center py-16 card p-8">
            <p className="text-sm font-bold text-slate-500">
              {language === 'am' ? 'ከፍለጋዎ ጋር የሚመሳሰል ህፃን አልተገኘም።' : 'No children found matching your search term.'}
            </p>
          </div>
        )}

        {totalPages > 1 && (
          <nav className="flex flex-wrap items-center justify-center gap-2" aria-label={language === 'am' ? 'የገጽ ምርጫ' : 'Pagination'}>
            <button
              onClick={() => setCurrentPage(Math.max(1, safePage - 1))}
              disabled={safePage === 1}
              className="btn btn-sm min-h-11 rounded-xl bg-slate-900 text-white disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label={language === 'am' ? 'ቀዳሚ ገጽ' : 'Previous page'}
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                aria-current={page === safePage ? 'page' : undefined}
                aria-label={`${language === 'am' ? 'ገጽ' : 'Page'} ${page}`}
                className={`w-11 h-11 rounded-xl text-sm font-bold transition-colors ${page === safePage ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >
                {page}
              </button>
            ))}

            <button
              onClick={() => setCurrentPage(Math.min(totalPages, safePage + 1))}
              disabled={safePage === totalPages}
              className="btn btn-sm min-h-11 rounded-xl bg-slate-900 text-white disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label={language === 'am' ? 'ቀጣይ ገጽ' : 'Next page'}
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </nav>
        )}

        {/* Detailed Child Profile Modal */}
        <AnimatePresence>
          {selectedChild && (
            <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md">
              <div className="min-h-full flex items-start justify-center p-4">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-white rounded-3xl max-w-2xl w-full p-5 sm:p-8 space-y-6 relative text-left shadow-pop border border-slate-100 my-auto"
                  role="dialog"
                  aria-modal="true"
                >
                <button
                  onClick={() => setSelectedChild(null)}
                  className="absolute top-5 right-5 w-11 h-11 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
                  aria-label={language === 'am' ? 'መገለጫውን ዝጋ' : 'Close profile'}
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>

                <div className="flex items-center gap-4 pr-12">
                  <img
                    src={getAvatarUrl(selectedChild)}
                    alt={selectedChild.name}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-pink-200 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="badge-pink">{getCategoryLabel(classGroupOf(selectedChild.age)?.id ?? '')}</span>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-2 break-words">{selectedChild.name}</h2>
                    <p className="text-sm text-slate-500 font-bold">
                      {t('children.grade')} {language === 'am' && selectedChild.gradeAm ? selectedChild.gradeAm : selectedChild.grade} • {t('children.age')} {selectedChild.age}
                    </p>
                  </div>
                </div>

                {/* Favourite Verse — always shown; falls back to a default when the admin left it blank */}
                  <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200 space-y-1.5">
                    <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1">
                      <Sparkles className="w-4 h-4 text-amber-600" aria-hidden="true" /> {t('children.verse')}
                    </span>
                    <p className="text-sm font-semibold text-amber-950 italic">
                      "{childVerse(selectedChild)}"
                    </p>
                  </div>

                <div className="space-y-3 text-sm text-slate-700 leading-relaxed font-normal">
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                    <span className="font-bold text-slate-900 block mb-1.5 flex items-center gap-1.5">
                      <GraduationCap className="w-4 h-4 text-indigo-500" aria-hidden="true" />
                      {language === 'am' ? 'የወደፊት ህልምና ራእይ:' : 'Dream & Future Vision:'}
                    </span>
                    <p>{selectedChild.name} {language === 'am' ? `እንደ ${selectedChild.dreamAm || selectedChild.dream} በመሆን የእግዚአብሔርን መንግሥት ማገልገል ይፈልጋል።` : `wants to become a ${selectedChild.dream} to serve the Kingdom of God.`}</p>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                    <span className="font-bold text-slate-900 block mb-1.5">{language === 'am' ? 'ትርፍ ጊዜና ፍላጎቶች:' : 'Favorite Hobby & Activities:'}</span>
                    <p>{language === 'am' && selectedChild.hobbyAm ? selectedChild.hobbyAm : selectedChild.hobby}</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex justify-end">
                  <button onClick={() => setSelectedChild(null)} className="btn btn-primary">
                    {language === 'am' ? 'ዝጋ' : 'Close Profile'}
                  </button>
                </div>
                </motion.div>
              </div>
            </div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}

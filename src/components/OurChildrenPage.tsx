import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, X, Calendar, Pin, ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { useLockBodyScroll } from '../hooks/useLockBodyScroll';
import {
  ChildrenMemoryPhoto,
  getChildrenMemories,
  subscribeChildrenMemories,
} from '../childrenGalleryStore';

const PAGE_SIZE = 12;

export default function OurChildrenPage() {
  const { language } = useLanguage();
  const [memories, setMemories] = useState<ChildrenMemoryPhoto[]>(() => getChildrenMemories());
  const [selectedEvent, setSelectedEvent] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [selectedPhoto, setSelectedPhoto] = useState<ChildrenMemoryPhoto | null>(null);

  useLockBodyScroll(!!selectedPhoto);

  useEffect(() => {
    return subscribeChildrenMemories(() => setMemories(getChildrenMemories()));
  }, []);

  const events = useMemo(() => {
    const list: string[] = [];
    memories.forEach((m) => {
      if (m.event && !list.includes(m.event)) list.push(m.event);
    });
    return list.sort((a, b) => a.localeCompare(b));
  }, [memories]);

  useEffect(() => {
    if (selectedEvent !== 'all' && !events.includes(selectedEvent)) {
      setSelectedEvent('all');
    }
  }, [events, selectedEvent]);

  const allLabel = language === 'am' ? 'ሁሉም ትዝታዎች' : 'All Memories';

  const filtered = useMemo(() => {
    const searchLower = (searchTerm || '').toLowerCase();
    const list = memories.filter((m) => {
      const matchesEvent = selectedEvent === 'all' || m.event === selectedEvent;
      const matchesSearch =
        (m.title || '').toLowerCase().includes(searchLower) ||
        (m.description || '').toLowerCase().includes(searchLower) ||
        (m.date || '').toLowerCase().includes(searchLower) ||
        (m.event || '').toLowerCase().includes(searchLower);
      return matchesEvent && matchesSearch;
    });
    const pinned = list.filter((m) => m.pinned);
    const rest = list.filter((m) => !m.pinned);
    return [...pinned, ...rest];
  }, [memories, selectedEvent, searchTerm]);

  useEffect(() => {
    setPage(1);
  }, [selectedEvent, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const changePage = (next: number) => {
    setPage(Math.min(Math.max(1, next), totalPages));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-pink-50/20 pt-4 pb-10 sm:pt-10 sm:pb-14 px-4 sm:px-6 lg:px-8 text-left">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Event Filter & Search */}
        <div className="card p-4 sm:p-6 space-y-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 -mx-1 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <button
                onClick={() => setSelectedEvent('all')}
                aria-pressed={selectedEvent === 'all'}
                className={`btn btn-sm min-h-11 rounded-full shrink-0 whitespace-nowrap ${selectedEvent === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >
                {allLabel}
              </button>
              {events.map((eventName) => (
                <button
                  key={eventName}
                  onClick={() => setSelectedEvent(eventName)}
                  aria-pressed={selectedEvent === eventName}
                  className={`btn btn-sm min-h-11 rounded-full shrink-0 whitespace-nowrap ${selectedEvent === eventName ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  {eventName}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={language === 'am' ? 'ትዝታዎችን ይፈልጉ...' : 'Search memories...'}
                className="input pl-10"
                aria-label={language === 'am' ? 'ትዝታዎችን ይፈልጉ' : 'Search memories'}
              />
            </div>
          </div>
        </div>

        {/* Memory Grid */}
        {filtered.length > 0 ? (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6 lg:gap-8">

              <AnimatePresence>
                {paged.map((photo) => (
                  <motion.button
                    key={photo.id}
                    layout
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    onClick={() => setSelectedPhoto(photo)}
                    className="card card-hover overflow-hidden flex flex-col text-left group cursor-pointer"
                  >
                    <div className="relative w-full aspect-4/3 bg-slate-100 overflow-hidden">
                      <img
                        src={photo.image}
                        alt={photo.title}
                        className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-950/70 to-transparent pointer-events-none" aria-hidden="true" />

                      <div className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-slate-950/80 backdrop-blur-md text-white text-[10px] sm:text-xs font-bold px-2 sm:px-3 py-1 sm:py-1.5 rounded-full border border-white/20">
                        {photo.event}
                      </div>

                      {photo.pinned && (
                        <div className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-amber-500 text-white w-7 h-7 rounded-full flex items-center justify-center shadow-md">
                          <Pin className="w-3.5 h-3.5" aria-hidden="true" />
                        </div>
                      )}

                      <div className="absolute bottom-2 right-2 sm:bottom-3 sm:right-3 flex items-center gap-1 text-white text-[10px] sm:text-xs font-bold">
                        <Calendar className="w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                        {photo.date}
                      </div>
                    </div>

                    <div className="p-3 sm:p-5 flex-1">
                      <p className="text-[11px] sm:text-sm text-slate-600 font-medium leading-relaxed line-clamp-2">{photo.description}</p>
                    </div>
                  </motion.button>
                ))}
              </AnimatePresence>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => changePage(page - 1)}
                  disabled={page === 1}
                  className="btn btn-secondary min-h-11 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed"
                  aria-label={language === 'am' ? 'የቀድሞ ገጽ' : 'Previous page'}
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  {language === 'am' ? 'ቀዳሚ' : 'Previous'}
                </button>
                <span className="text-sm font-bold text-slate-600">
                  {language === 'am' ? `ገጽ ${page} / ${totalPages}` : `Page ${page} of ${totalPages}`}
                </span>
                <button
                  onClick={() => changePage(page + 1)}
                  disabled={page === totalPages}
                  className="btn btn-secondary min-h-11 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed"
                  aria-label={language === 'am' ? 'የቀጣይ ገጽ' : 'Next page'}
                >
                  {language === 'am' ? 'ቀጣይ' : 'Next'}
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-16 card p-8">
            <div className="w-16 h-16 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto mb-4">
              <Search className="w-7 h-7 text-slate-400" aria-hidden="true" />
            </div>
            <p className="text-sm font-bold text-slate-500">
              {language === 'am' ? 'ከፍለጋዎ ጋር የሚመሳሰል ትዝታ አልተገኘም።' : 'No memories found matching your search.'}
            </p>
          </div>
        )}

        {/* Photo Lightbox */}
        <AnimatePresence>
          {selectedPhoto && (
            <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md">
              <div className="min-h-full flex items-start justify-center p-4">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden relative text-left shadow-pop border border-slate-100 my-auto"
                  role="dialog"
                  aria-modal="true"
                >
                  <button
                    onClick={() => setSelectedPhoto(null)}
                    className="absolute top-4 right-4 w-11 h-11 rounded-full bg-slate-950/70 hover:bg-slate-950 text-white flex items-center justify-center transition-colors z-10"
                    aria-label={language === 'am' ? 'ትዝታውን ዝጋ' : 'Close memory'}
                  >
                    <X className="w-5 h-5" aria-hidden="true" />
                  </button>

                  <div className="w-full aspect-video bg-slate-100">
                    <img
                      src={selectedPhoto.image}
                      alt={selectedPhoto.title}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div className="p-5 sm:p-8 space-y-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="badge-pink">{selectedPhoto.event}</span>
                      <span className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold uppercase tracking-wider">
                        <Calendar className="w-3.5 h-3.5" aria-hidden="true" /> {selectedPhoto.date}
                      </span>
                    </div>

                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug">{selectedPhoto.title}</h2>
                    <p className="text-sm text-slate-600 leading-relaxed font-normal">{selectedPhoto.description}</p>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                      <button onClick={() => setSelectedPhoto(null)} className="btn btn-primary">
                        {language === 'am' ? 'ዝጋ' : 'Close'}
                      </button>
                    </div>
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

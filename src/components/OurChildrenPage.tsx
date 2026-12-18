import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, X, Calendar, Pin, ChevronLeft, ChevronRight, Film, Play, Image as ImageIcon } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { useLockBodyScroll } from '../hooks/useLockBodyScroll';
import SmartImage from './SmartImage';
import AdaptiveImageFrame from './AdaptiveImageFrame';
import {
  ChildrenMemoryPhoto,
  getChildrenMemories,
  getChildrenMemoryImages,
  orderChildrenMemoriesForDisplay,
  subscribeChildrenMemories,
} from '../childrenGalleryStore';

const PAGE_SIZE = 12;
const VIDEOS_FILTER = '__videos__';

export default function OurChildrenPage() {
  const { language } = useLanguage();
  const [memories, setMemories] = useState<ChildrenMemoryPhoto[]>(() => getChildrenMemories());
  const [selectedEvent, setSelectedEvent] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [selectedPhoto, setSelectedPhoto] = useState<ChildrenMemoryPhoto | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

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
    if (selectedEvent !== 'all' && selectedEvent !== VIDEOS_FILTER && !events.includes(selectedEvent)) {
      setSelectedEvent('all');
    }
  }, [events, selectedEvent]);

  const allLabel = language === 'am' ? 'ሁሉም ትዝታዎች' : 'All Memories';
  const videoCount = useMemo(() => memories.filter((m) => !!m.video).length, [memories]);

  const filtered = useMemo(() => {
    const searchLower = (searchTerm || '').toLowerCase();
    const list = memories.filter((m) => {
      const matchesFilter =
        selectedEvent === VIDEOS_FILTER
          ? !!m.video
          : selectedEvent === 'all' || m.event === selectedEvent;
      const matchesSearch =
        (m.title || '').toLowerCase().includes(searchLower) ||
        (m.description || '').toLowerCase().includes(searchLower) ||
        (m.date || '').toLowerCase().includes(searchLower) ||
        (m.event || '').toLowerCase().includes(searchLower);
      return matchesFilter && matchesSearch;
    });
    return orderChildrenMemoriesForDisplay(list);
  }, [memories, selectedEvent, searchTerm]);

  useEffect(() => {
    setPage(1);
  }, [selectedEvent, searchTerm]);

  const selectedIndex = selectedPhoto
    ? filtered.findIndex((m) => m.id === selectedPhoto.id)
    : -1;
  const selectedImages = useMemo(
    () => (selectedPhoto ? getChildrenMemoryImages(selectedPhoto) : []),
    [selectedPhoto]
  );
  const safeImageIndex = selectedImages.length > 0 ? Math.min(selectedImageIndex, selectedImages.length - 1) : 0;
  const currentImage = selectedImages[safeImageIndex] || selectedPhoto?.image || '';

  useEffect(() => {
    setSelectedImageIndex(0);
  }, [selectedPhoto?.id]);

  const stepSelected = (delta: number) => {
    setSelectedPhoto((prev) => {
      if (!prev || filtered.length < 2) return prev;
      const idx = filtered.findIndex((m) => m.id === prev.id);
      const base = idx >= 0 ? idx : 0;
      return filtered[(base + delta + filtered.length) % filtered.length];
    });
  };

  const stepImage = (delta: number) => {
    if (selectedImages.length < 2) return;
    setSelectedImageIndex((prev) => (prev + delta + selectedImages.length) % selectedImages.length);
  };

  const handleImageTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleImageTouchEnd = (e: React.TouchEvent) => {
    const startX = touchStartX.current;
    touchStartX.current = null;
    if (startX === null || selectedImages.length < 2) return;
    const endX = e.changedTouches[0]?.clientX ?? startX;
    const delta = endX - startX;
    if (Math.abs(delta) < 40) return;
    stepImage(delta < 0 ? 1 : -1);
  };

  useEffect(() => {
    if (!selectedPhoto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedPhoto(null);
        return;
      }
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const delta = e.key === 'ArrowRight' ? 1 : -1;
      if (selectedImages.length > 1) {
        setSelectedImageIndex((prev) => (prev + delta + selectedImages.length) % selectedImages.length);
        return;
      }
      if (filtered.length < 2) return;
      const idx = filtered.findIndex((m) => m.id === selectedPhoto.id);
      const base = idx >= 0 ? idx : 0;
      setSelectedPhoto(filtered[(base + delta + filtered.length) % filtered.length]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedPhoto, filtered, selectedImages]);

  const pinnedMemories = filtered.filter((item) => item.pinned);
  const regularMemories = filtered.filter((item) => !item.pinned);
  const totalPages = Math.max(1, Math.ceil(regularMemories.length / PAGE_SIZE));
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const paged = regularMemories.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const changePage = (next: number) => {
    setPage(Math.min(Math.max(1, next), totalPages));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderMemoryCard = (photo: ChildrenMemoryPhoto, featured = false) => (
    <button
      key={photo.id}
      onClick={() => setSelectedPhoto(photo)}
      className={`card card-hover overflow-hidden flex flex-col w-full text-left group cursor-pointer break-inside-avoid ${
        featured ? 'ring-2 ring-amber-300/80 shadow-card' : 'mb-3 sm:mb-6 lg:mb-8'
      }`}
    >
      <div className="relative w-full bg-slate-50 overflow-hidden">
        {photo.video ? (
          <>
            <video
              src={photo.video}
              poster={photo.image}
              muted
              loop
              playsInline
              preload="metadata"
              className={`block w-full h-auto object-contain bg-slate-50 pointer-events-none ${featured ? 'max-h-[55vh]' : 'max-h-[80vh]'}`}
            />
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-slate-950/65 text-white flex items-center justify-center border border-white/35 shadow-lg">
                <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-white translate-x-0.5" aria-hidden="true" />
              </span>
            </div>
          </>
        ) : (
          <SmartImage
            src={photo.image}
            alt={photo.title}
            meta={photo.imageMeta?.[0]}
            maxHeight={featured ? '55vh' : '70vh'}
            sizes={featured ? '(min-width: 1280px) 1100px, 100vw' : '(min-width: 1280px) 300px, (min-width: 1024px) 30vw, 45vw'}
            className="object-center group-hover:scale-105 transition-transform duration-500"
            referrerPolicy="no-referrer"
          />
        )}
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-950/70 to-transparent pointer-events-none" aria-hidden="true" />

        <div className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-slate-950/80 backdrop-blur-md text-white text-[10px] sm:text-xs font-bold px-2 sm:px-3 py-1 sm:py-1.5 rounded-full border border-white/20 flex items-center gap-1.5">
          {photo.video && <Film className="w-3 h-3" aria-hidden="true" />}
          {photo.event}
        </div>

        {photo.pinned && (
          <div className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-amber-500 text-white w-7 h-7 rounded-full flex items-center justify-center shadow-md">
            <Pin className="w-3.5 h-3.5" aria-hidden="true" />
          </div>
        )}

        {!photo.video && getChildrenMemoryImages(photo).length > 1 && (
          <div className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 inline-flex items-center gap-1 rounded-full bg-slate-950/80 text-white text-[10px] sm:text-xs font-bold px-2 sm:px-2.5 py-1 backdrop-blur-md">
            <ImageIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
            {getChildrenMemoryImages(photo).length}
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
    </button>
  );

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
              <button
                onClick={() => setSelectedEvent(VIDEOS_FILTER)}
                aria-pressed={selectedEvent === VIDEOS_FILTER}
                className={`btn btn-sm min-h-11 rounded-full shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 ${selectedEvent === VIDEOS_FILTER ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >
                <Film className="w-3.5 h-3.5" aria-hidden="true" />
                {language === 'am' ? 'ቪዲዮዎች' : 'Videos'}
                <span className="tabular-nums opacity-60">{videoCount}</span>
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
            {pinnedMemories.length > 0 && (
              <section className="space-y-3 sm:space-y-4" aria-label={language === 'am' ? 'የተሰኩ ትዝታዎች' : 'Pinned memories'}>
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                    <Pin className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                  <h2 className="text-sm sm:text-base font-black text-slate-900">
                    {language === 'am' ? 'የተሰኩ ትዝታዎች' : 'Pinned Memories'}
                  </h2>
                </div>
                <div className={`grid grid-cols-1 ${pinnedMemories.length > 1 ? 'md:grid-cols-2' : ''} gap-4 sm:gap-6`}>
                  {pinnedMemories.map((photo) => renderMemoryCard(photo, true))}
                </div>
              </section>
            )}

            {paged.length > 0 && (
              <div className="columns-2 lg:columns-3 xl:columns-4 gap-3 sm:gap-6 lg:gap-8 [column-fill:balance]">
                {paged.map((photo) => renderMemoryCard(photo))}
              </div>
            )}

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
              {language === 'am'
                ? selectedEvent === VIDEOS_FILTER
                  ? 'ቪዲዮ አልተገኘም።'
                  : 'ከፍለጋዎ ጋር የሚመሳሰል ትዝታ አልተገኘም።'
                : selectedEvent === VIDEOS_FILTER
                  ? 'No videos found matching your search.'
                  : 'No memories found matching your search.'}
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

                  <div
                    className="relative flex items-center justify-center w-full min-h-[240px] bg-slate-50 touch-pan-y"
                    onTouchStart={handleImageTouchStart}
                    onTouchEnd={handleImageTouchEnd}
                  >
                    {selectedPhoto.video ? (
                      <video
                        key={selectedPhoto.id}
                        src={selectedPhoto.video}
                        poster={selectedPhoto.image}
                        controls
                        autoPlay
                        playsInline
                        preload="metadata"
                        className="max-h-[70vh] h-auto w-auto max-w-full object-contain bg-slate-50"
                      />
                    ) : (
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                          key={`${selectedPhoto.id}-${safeImageIndex}`}
                          initial={{ opacity: 0, x: 24 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -24 }}
                          transition={{ duration: 0.2 }}
                          className="w-full"
                        >
                          <AdaptiveImageFrame
                            src={currentImage}
                            alt={`${selectedPhoto.title}${selectedImages.length > 1 ? ` - ${safeImageIndex + 1}` : ''}`}
                            meta={selectedPhoto.imageMeta?.[safeImageIndex]}
                            maxHeight="70vh"
                            priority
                            sizes="(min-width: 768px) 42rem, 100vw"
                            referrerPolicy="no-referrer"
                          />
                        </motion.div>
                      </AnimatePresence>
                    )}

                    {!selectedPhoto.video && selectedImages.length > 1 ? (
                      <>
                        <button
                          type="button"
                          onClick={() => stepImage(-1)}
                          className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-slate-950/65 hover:bg-slate-950 text-white flex items-center justify-center border border-white/25 shadow-lg z-20"
                          aria-label={language === 'am' ? 'የቀድሞ ፎቶ' : 'Previous photo'}
                        >
                          <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => stepImage(1)}
                          className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-slate-950/65 hover:bg-slate-950 text-white flex items-center justify-center border border-white/25 shadow-lg z-20"
                          aria-label={language === 'am' ? 'ቀጣይ ፎቶ' : 'Next photo'}
                        >
                          <ChevronRight className="w-5 h-5" aria-hidden="true" />
                        </button>
                        <span className="absolute top-3 left-1/2 -translate-x-1/2 bg-slate-950/70 text-white text-[11px] font-bold px-3 py-1 rounded-full z-20 tabular-nums">
                          {safeImageIndex + 1} / {selectedImages.length}
                        </span>
                      </>
                    ) : filtered.length > 1 ? (
                      <>
                        <button
                          type="button"
                          onClick={() => stepSelected(-1)}
                          className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-slate-950/65 hover:bg-slate-950 text-white flex items-center justify-center border border-white/25 shadow-lg z-20"
                          aria-label={language === 'am' ? 'ያለፈው ትዝታ' : 'Previous memory'}
                        >
                          <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => stepSelected(1)}
                          className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-slate-950/65 hover:bg-slate-950 text-white flex items-center justify-center border border-white/25 shadow-lg z-20"
                          aria-label={language === 'am' ? 'ቀጣይ ትዝታ' : 'Next memory'}
                        >
                          <ChevronRight className="w-5 h-5" aria-hidden="true" />
                        </button>
                        <span className="absolute top-3 left-1/2 -translate-x-1/2 bg-slate-950/70 text-white text-[11px] font-bold px-3 py-1 rounded-full z-20 tabular-nums">
                          {(selectedIndex >= 0 ? selectedIndex : 0) + 1} / {filtered.length}
                        </span>
                      </>
                    ) : null}
                  </div>

                  <div className="p-5 sm:p-8 space-y-4">
                    {!selectedPhoto.video && selectedImages.length > 1 && (
                      <>
                        <div className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:thin]">
                          {selectedImages.map((image, index) => (
                            <button
                              key={`${selectedPhoto.id}-thumb-${index}`}
                              type="button"
                              onClick={() => setSelectedImageIndex(index)}
                              title={`${selectedPhoto.title} ${index + 1}`}
                              aria-label={`Photo ${index + 1} of ${selectedImages.length}`}
                              aria-current={index === safeImageIndex}
                              className={`relative w-14 h-14 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                                index === safeImageIndex
                                  ? 'border-pink-500 opacity-100'
                                  : 'border-transparent opacity-55 hover:opacity-100'
                              }`}
                            >
                              <img
                                src={image}
                                alt=""
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-contain bg-slate-50"
                                referrerPolicy="no-referrer"
                              />
                            </button>
                          ))}
                        </div>
                        <p className="text-[11px] sm:text-xs text-slate-400 font-semibold">
                          {language === 'am'
                            ? 'በጣት ወደ ጎን ያንሸራትቱ ወይም ቀስቶቹን ይጠቀሙ።'
                            : 'Swipe left or right, or use the arrows, to see all photos.'}
                        </p>
                      </>
                    )}

                    {filtered.length > 1 && (
                      <div className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:thin]">
                        {filtered.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setSelectedPhoto(item)}
                            title={item.title}
                            aria-label={item.title}
                            aria-current={item.id === selectedPhoto.id}
                            className={`relative w-14 h-14 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                              item.id === selectedPhoto.id
                                ? 'border-pink-500 opacity-100'
                                : 'border-transparent opacity-55 hover:opacity-100'
                            }`}
                          >
                            <img
                              src={item.image}
                              alt=""
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-contain bg-slate-50"
                              referrerPolicy="no-referrer"
                            />
                            {item.video && (
                              <span className="absolute inset-0 flex items-center justify-center bg-slate-950/35">
                                <Play className="w-3.5 h-3.5 fill-white text-white" aria-hidden="true" />
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="badge-pink flex items-center gap-1.5">
                        {selectedPhoto.video && <Film className="w-3 h-3" aria-hidden="true" />}
                        {selectedPhoto.event}
                      </span>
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

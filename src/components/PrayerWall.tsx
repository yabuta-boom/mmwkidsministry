import React, { useState } from 'react';
import { motion } from 'motion/react';
import { PrayerPost } from '../types';
import { useLanguage } from '../LanguageContext';
import { Heart, Star, Sparkles, MapPin, Cross, Sun, HandHeart, ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react';

interface PrayerWallProps {
  prayers: PrayerPost[];
  onAddPrayer: (prayer: PrayerPost) => void;
  onLikePrayer: (prayerId: string) => void;
}

const STICKER_ICONS = {
  pray: HandHeart,
  heart: Heart,
  star: Star,
  cross: Cross,
  sun: Sun,
} as const;

const STICKER_COLORS = {
  pray: 'text-indigo-600 bg-indigo-50',
  heart: 'text-pink-600 bg-pink-50',
  star: 'text-amber-600 bg-amber-50',
  cross: 'text-rose-600 bg-rose-50',
  sun: 'text-orange-600 bg-orange-50',
} as const;

export default function PrayerWall({ prayers, onAddPrayer, onLikePrayer }: PrayerWallProps) {
  const { language } = useLanguage();
  const [author, setAuthor] = useState('');
  const [location, setLocation] = useState('');
  const [message, setMessage] = useState('');
  const [selectedSticker, setSelectedSticker] = useState<'heart' | 'pray' | 'star' | 'cross' | 'sun'>('pray');
  const [formError, setFormError] = useState<string | null>(null);
  const [page, setPage] = useState(0);

  const PER_PAGE = 6;
  const totalPages = Math.max(1, Math.ceil(prayers.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages - 1);
  const visiblePrayers = prayers.slice(currentPage * PER_PAGE, currentPage * PER_PAGE + PER_PAGE);

  const stickers: { key: 'heart' | 'pray' | 'star' | 'cross' | 'sun'; label: string }[] = [
    { key: 'pray', label: language === 'am' ? 'ጸሎት' : 'Pray' },
    { key: 'heart', label: language === 'am' ? 'ፍቅር' : 'Love' },
    { key: 'star', label: language === 'am' ? 'በረከት' : 'Blessing' },
    { key: 'cross', label: language === 'am' ? 'እምነት' : 'Faith' },
    { key: 'sun', label: language === 'am' ? 'ተስፋ' : 'Hope' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !message.trim()) {
      setFormError(language === 'am' ? 'እባክዎ ስምዎንና የጸሎት ወይም የማበረታቻ መልእክትዎን ይፃፉ!' : 'Please fill out your name and write an encouraging prayer message!');
      return;
    }
    setFormError(null);

    const newPrayer: PrayerPost = {
      id: `prayer-${Date.now()}`,
      author: author.trim(),
      location: location.trim() || (language === 'am' ? 'አባል' : 'Global Supporter'),
      message: message.trim(),
      timestamp: new Date().toISOString(),
      likes: 0,
      sticker: selectedSticker,
    };

    onAddPrayer(newPrayer);

    setAuthor('');
    setLocation('');
    setMessage('');
    setSelectedSticker('pray');
  };

  return (
    <section className="pt-6 sm:pt-10 pb-10 sm:pb-16 bg-white border-b border-slate-200/60" id="prayers">
      <div className="container-app">

        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-8">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
            {language === 'am' ? 'የቃል ኪዳን ጸሎት ግድግዳ' : 'Covenant Prayer Wall'}
          </h2>
          <p className="text-muted max-w-xl mx-auto">
            {language === 'am' ? 'ለሰንበት ትምህርት ልጆቻችን፣ መምህራን እና የመንግሥት ፕሮጀክቶች ከእኛ ጋር በጸሎት ይቀላቀሉ።' : 'Join with us in prayer for our Sunday school children, teachers, and kingdom building projects.'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">

          {/* Write a Prayer Form Card */}
          <div className="lg:col-span-4 order-2 lg:order-1 card p-5 sm:p-8 space-y-6 text-left">
            <div className="space-y-1.5">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-600" aria-hidden="true" />
                {language === 'am' ? 'ጸሎት ይፃፉ' : 'Write a Prayer'}
              </h3>
              <p className="text-sm text-slate-500">
                {language === 'am' ? 'የሚፅፉት መልእክት ወዲያውኑ በጸሎት ግድግዳው ላይ ይታያል።' : 'Your message will display instantly on the live wall for everyone to see.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <label htmlFor="prayer-name" className="label">{language === 'am' ? 'ስምዎ' : 'Your Name'}</label>
                <input
                  id="prayer-name"
                  type="text"
                  placeholder={language === 'am' ? 'ምሳሌ፡ ዲያቆን ሳሙኤል' : 'e.g. Deacon Samuel'}
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="input"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="prayer-location" className="label">{language === 'am' ? 'ቦታ' : 'Location'}</label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  <input
                    id="prayer-location"
                    type="text"
                    placeholder={language === 'am' ? 'ምሳሌ፡ አዲስ አበባ / አሜሪካ' : 'e.g. Addis Ababa / USA'}
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="input pl-10"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="prayer-message" className="label">{language === 'am' ? 'መልእክትዎ' : 'Your Message'}</label>
                <textarea
                  id="prayer-message"
                  rows={3}
                  placeholder={language === 'am' ? 'የማበረታቻ፣ የጸሎት ወይም የመልካም ምኞት ቃልዎን ይፃፉ...' : 'Type words of blessing, scripture, or words of encouragement for our children...'}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="textarea"
                />
              </div>

              <div className="space-y-1.5">
                <span className="label">{language === 'am' ? 'ምልክት ይምረጡ' : 'Select Sticker'}</span>
                <div className="grid grid-cols-3 min-[440px]:grid-cols-5 gap-2">
                  {stickers.map((s) => {
                    const Icon = STICKER_ICONS[s.key];
                    return (
                      <button
                        key={s.key}
                        type="button"
                        onClick={() => setSelectedSticker(s.key)}
                        aria-pressed={selectedSticker === s.key}
                        className={`p-2 rounded-xl flex flex-col items-center justify-center gap-1 transition-all border min-h-[64px] min-w-0 ${
                          selectedSticker === s.key
                            ? 'border-indigo-600 bg-indigo-50 shadow-sm'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <Icon className={`w-5 h-5 ${STICKER_COLORS[s.key]}`} aria-hidden="true" />
                        <span className="text-[10px] font-bold text-slate-600 text-center leading-tight">{s.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

<button type="submit" className="btn btn-primary w-full">
                {language === 'am' ? 'ጸሎትን ለግድግዳው ይለጥፉ' : 'Post Prayer to Wall'}
              </button>

              {formError && (
                <p role="alert" className="text-sm font-semibold text-red-600 flex items-start gap-2 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  {formError}
                </p>
              )}
            </form>
          </div>

          {/* Wall Grid */}
          <div className="lg:col-span-8 order-1 lg:order-2 space-y-5">
            {prayers.length === 0 ? (
              <div className="card p-6 sm:p-14 text-center space-y-3">
                <div className="w-16 h-16 rounded-full bg-indigo-50 text-indigo-400 mx-auto flex items-center justify-center">
                  <HandHeart className="w-8 h-8" aria-hidden="true" />
                </div>
                <h4 className="text-lg font-bold text-slate-900">
                  {language === 'am' ? 'ገና ምንም ጸሎት አልተለጠፈም' : 'No prayers posted yet'}
                </h4>
                <p className="text-sm text-slate-500 max-w-sm mx-auto">
                  {language === 'am'
                    ? 'በግራ በኩል በመፃፍ ለልጆቻችንና ለአገልግሎቱ የመጀመሪያውን የጸሎት ቃል ይለጥፉ።'
                    : 'Be the first voice of blessing — post a prayer for our children and the ministry using the form on the left.'}
                </p>
              </div>
            ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {visiblePrayers.map((prayer) => {
                const StickerIcon = STICKER_ICONS[prayer.sticker];
                return (
                  <motion.div
                    key={prayer.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="card card-hover p-6 flex flex-col justify-between space-y-4 text-left"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 font-bold text-sm flex items-center justify-center uppercase shrink-0">
                            {prayer.author.charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-sm font-bold text-slate-900 truncate">{prayer.author}</h4>
                            <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
                              <MapPin className="w-3 h-3" aria-hidden="true" /> {language === 'am' && prayer.locationAm ? prayer.locationAm : prayer.location}
                            </span>
                          </div>
                        </div>
                        <span className={`p-2 rounded-xl ${STICKER_COLORS[prayer.sticker]}`} aria-hidden="true">
                          <StickerIcon className="w-5 h-5" />
                        </span>
                      </div>

                      <p className="text-sm text-slate-600 font-normal leading-relaxed italic">
                        "{language === 'am' && prayer.messageAm ? prayer.messageAm : prayer.message}"
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-200/70 flex items-center justify-between text-xs text-slate-500 font-medium">
                      <span>{new Date(prayer.timestamp).toLocaleDateString()}</span>
                      <button
                        onClick={() => onLikePrayer(prayer.id)}
                        className="btn btn-xs min-h-11 gap-1.5 rounded-full bg-white border border-slate-200 text-slate-600 hover:border-pink-300 hover:text-pink-600"
                      >
                        <Heart className="w-3.5 h-3.5 text-pink-500 fill-pink-500" aria-hidden="true" />
                        {prayer.likes} {language === 'am' ? 'አሜን' : 'Amens'}                    </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
            )}

            {prayers.length > PER_PAGE && (
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  disabled={currentPage === 0}
                  aria-label={language === 'am' ? 'ቀዳሚ ገጽ' : 'Previous page'}
                  className="w-11 h-11 rounded-full border border-slate-200 bg-white text-slate-600 flex items-center justify-center hover:border-indigo-400 hover:text-indigo-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                </button>

                <div className="flex flex-wrap items-center justify-center gap-1">
                  {Array.from({ length: totalPages }).map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setPage(i)}
                      aria-label={`${language === 'am' ? 'ገጽ' : 'Page'} ${i + 1}`}
                      aria-current={i === currentPage}
                      className="w-10 h-10 shrink-0 p-0 flex items-center justify-center"
                    >
                      <span className={`block w-2.5 h-2.5 rounded-full transition-all ${
                        i === currentPage
                          ? 'bg-indigo-600 w-6'
                          : 'bg-slate-300 hover:bg-slate-400'
                      }`} />
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  disabled={currentPage === totalPages - 1}
                  aria-label={language === 'am' ? 'ቀጣይ ገጽ' : 'Next page'}
                  className="w-11 h-11 rounded-full border border-slate-200 bg-white text-slate-600 flex items-center justify-center hover:border-indigo-400 hover:text-indigo-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-5 h-5" aria-hidden="true" />
                </button>

                <span className="text-xs font-bold text-slate-500 ml-1 sm:hidden">
                  {currentPage + 1} / {totalPages}
                </span>
              </div>
            )}
          </div>

        </div>

      </div>
    </section>
  );
}

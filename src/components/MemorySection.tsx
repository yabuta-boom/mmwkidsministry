import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../LanguageContext';
import { useLockBodyScroll } from '../hooks/useLockBodyScroll';
import { MemoryPhotoItem, getMemories, subscribe } from '../memoryStore';
import { rotateByDay } from '../rotateUtils';
import {
  Calendar, X, Heart, Search,
  ChevronLeft, ChevronRight, ArrowLeft, Loader2, User, Download, Tv, Play
} from 'lucide-react';
import { 
  ethiopiaKidsLearning, 
  ethiopiaKidsMeals, 
  ethiopiaKidsChoir,
  sundaySchoolHeroImg,
  christianSchoolImg
} from '../data';

interface GalleryPhoto {
  id: string;
  title: string;
  description: string;
  date: string;
  photographer: string;
  image: string;
  category: string;
  video?: string;
  pinned?: boolean;
  billboard?: boolean;
  likes: number;
}

interface MemorySectionProps {
}

type MediaFilter = 'photos' | 'videos';

export default function MemorySection() {
  const { t, language } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [zoomPhoto, setZoomPhoto] = useState<GalleryPhoto | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [mediaFilter, setMediaFilter] = useState<MediaFilter>('photos');
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [visibleCount, setVisibleCount] = useState<Record<string, number>>({
    'Class Learning': 6,
    'Events': 6,
    'Summer Camp': 6,
  });

  useLockBodyScroll(!!selectedCategory || !!zoomPhoto);

  // Category display names in Amharic
  const catLabel = (cat: string) =>
    language === 'am'
      ? cat === 'Class Learning' ? 'የክፍል ትምህርት' : cat === 'Events' ? 'ዝግጅቶችና አምልኮ' : cat === 'Summer Camp' ? 'የበጋ ካምፕ' : cat
      : cat;

  // Admin-uploaded memories (shared store) merged into the visitor gallery
  const [adminMemories, setAdminMemories] = useState<MemoryPhotoItem[]>(() => getMemories());
  useEffect(() => {
    return subscribe(() => {
      setAdminMemories(getMemories());
    });
  }, []);

  const adminPhotos: GalleryPhoto[] = useMemo(() => {
    return adminMemories.map((m) => ({
      id: m.id,
      title: m.title,
      description: m.description,
      date: m.date,
      photographer: m.photographer,
      image: m.image,
      category: m.category,
      video: m.video,
      pinned: m.pinned,
      billboard: m.billboard,
      likes: 0,
    }));
  }, [adminMemories]);

  // Base categories — covers use the same photos the admin selected for the
  // home digital billboard, grouped by category (fall back to any photo, then stock).
  const categorySummary = useMemo(() => {
    const meta = [
      {
        key: 'Class Learning',
        enTitle: 'Active Class Learning',
        amTitle: 'የትምህርትና የመማር ጊዜያት',
        enDesc: 'Foundational education, math, and literacy lessons held inside our classrooms.',
        amDesc: 'በክፍሎቻችን ውስጥ የሚሰጡ የሂሳብ፣ የፊደልና የመጽሐፍ ቅዱስ ትምህርት ክፍለ ጊዜያት።',
        enTag: 'Empowering minds with truth and knowledge',
        amTag: 'ትውልድን በእውነትና በእውቀት ማነፅ',
        fallback: ethiopiaKidsLearning
      },
      {
        key: 'Events',
        enTitle: 'Worship & Holy Events',
        amTitle: 'የአምልኮና ቅዱስ ዝግጅቶች',
        enDesc: 'Gubaye worship, offering ceremonies, and holy events celebrated together with our people in the congregation.',
        amDesc: 'በጉባኤ ውስጥ የሚደረጉ የአምልኮ፣ የገንዘብ ሥነ-ሥርዓትና ቅዱስ ዝግጅቶች ለህዝብ።',
        enTag: 'Worship, offering & sacred celebrations',
        amTag: 'በደስታና በምስጋና ማገልገል',
        fallback: ethiopiaKidsChoir
      },
      {
        key: 'Summer Camp',
        enTitle: 'Summer Camp Memories',
        amTitle: 'የበጋ ካምፕ ትዝታዎች',
        enDesc: 'Joyful summer camp trips, games, and unforgettable bonding memories shared together outdoors.',
        amDesc: 'አስደሳች የበጋ የልህቀት ጉዞዎች፣ ጨዋታዎችና አብሮ የመኖር ደስታ ትዝታዎች።',
        enTag: 'Adventures & joyful memories',
        amTag: 'ጀብዱና አስደሳች ትዝታ',
        fallback: sundaySchoolHeroImg
      }
    ];

    // Slides = all admin-selected billboard photos in this category (like the hero
    // cycle). Fall back to any photo in the category, then to the stock image.
    const slidesByCat: Record<string, string[]> = {};
    const firstByCat: Record<string, string> = {};
    adminPhotos.forEach((p) => {
      if (!firstByCat[p.category]) firstByCat[p.category] = p.image;
      if (p.billboard && p.image) {
        if (!slidesByCat[p.category]) slidesByCat[p.category] = [];
        if (!slidesByCat[p.category].includes(p.image)) slidesByCat[p.category].push(p.image);
      }
    });

    return meta.map((m) => {
      const slides = slidesByCat[m.key]?.length
        ? slidesByCat[m.key]
        : (firstByCat[m.key] ? [firstByCat[m.key]] : [m.fallback]);
      return {
        key: m.key,
        title: language === 'am' ? m.amTitle : m.enTitle,
        description: language === 'am' ? m.amDesc : m.enDesc,
        tagline: language === 'am' ? m.amTag : m.enTag,
        slides,
        billboard: !!slidesByCat[m.key]?.length
      };
    });
  }, [adminPhotos, language]);

  // The cover of each folder is a mini digital billboard: it cycles through the
  // same slides the admin picked for the home hero, locked per category.
  const [coverIndex, setCoverIndex] = useState<Record<string, number>>({});
  useEffect(() => {
    const timers = categorySummary.map((cat) =>
      setInterval(() => {
        if (cat.slides.length > 1) {
          setCoverIndex((prev) => ({ ...prev, [cat.key]: ((prev[cat.key] || 0) + 1) % cat.slides.length }));
        }
      }, 4000)
    );
    return () => timers.forEach(clearInterval);
  }, [categorySummary]);

  const coverImage = (key: string, idx: number) => {
    const cat = categorySummary.find((c) => c.key === key);
    if (!cat || cat.slides.length === 0) return '';
    return cat.slides[idx % cat.slides.length];
  };

  // Rich extended photos database utilizing our authentic generated assets
  const [photosDatabase, setPhotosDatabase] = useState<GalleryPhoto[]>([
    // EDUCATION ALBUM
    {
      id: 'edu-1',
      category: 'Class Learning',
      title: 'Eager Eyes & New Notebooks',
      description: 'Vulnerable children receive custom exercise books and pencil packages on the first Sunday of registration in Addis Ababa.',
      date: 'June 14, 2026',
      photographer: 'Sister Selamawit',
      image: ethiopiaKidsLearning,
      video: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      likes: 34
    },
    {
      id: 'edu-2',
      category: 'Class Learning',
      title: 'First Grade Reading Circle',
      description: 'Volunteer teacher leading the youngest children through basic literacy exercises and alphabet tracing.',
      date: 'May 28, 2026',
      photographer: 'Deacon Samuel',
      image: sundaySchoolHeroImg,
      likes: 41
    },
    {
      id: 'edu-3',
      category: 'Class Learning',
      title: 'Shared Textbooks & Group Work',
      description: 'Absolute equality of resources. Group study ensures that children collaborate, assist each other, and grow together.',
      date: 'June 07, 2026',
      photographer: 'Sister Selamawit',
      image: christianSchoolImg,
      likes: 29
    },
    {
      id: 'edu-4',
      category: 'Class Learning',
      title: 'Sunday Morning Devotional Study',
      description: 'Children learning moral values, biblical history, and community ethics in a peaceful morning class.',
      date: 'April 19, 2026',
      photographer: 'Pastor Yosef',
      image: ethiopiaKidsLearning,
      likes: 48
    },
    {
      id: 'edu-5',
      category: 'Class Learning',
      title: 'Writing Practicum',
      description: 'Practicing English grammar and Amharic script on slate tablets and clean paper worksheets.',
      date: 'May 03, 2026',
      photographer: 'Deacon Samuel',
      image: sundaySchoolHeroImg,
      likes: 25
    },
    {
      id: 'edu-6',
      category: 'Class Learning',
      title: 'Outdoor Math Games',
      description: 'Using colorful wooden beads and outdoor spaces to teach elementary arithmetic to pre-school aged children.',
      date: 'May 10, 2026',
      photographer: 'Sister Selamawit',
      image: christianSchoolImg,
      likes: 39
    },
    {
      id: 'edu-7',
      category: 'Class Learning',
      title: 'New School Uniform Fitting',
      description: 'Ensuring absolute dignity: every single child receives tailored uniforms so they stand equal in their weekday academic circles.',
      date: 'June 21, 2026',
      photographer: 'Pastor Yosef',
      image: ethiopiaKidsLearning,
      likes: 54
    },
    {
      id: 'edu-8',
      category: 'Class Learning',
      title: 'Alphabet Recitation Celebration',
      description: 'Joyous cheers as the preschool class successfully memorizes and recites the full Amharic alphabet together.',
      date: 'July 05, 2026',
      photographer: 'Sister Selamawit',
      image: sundaySchoolHeroImg,
      likes: 62
    },

    // NUTRITION ALBUM
    {
      id: 'nut-1',
      category: 'Events',
      title: 'The Sunday High-Protein Feast',
      description: 'A look at the nutritious warm stew, healthy bread, and fruits served to all 70-100 children every Sunday.',
      date: 'July 05, 2026',
      photographer: 'Sister Martha',
      image: ethiopiaKidsMeals,
      likes: 58
    },
    {
      id: 'nut-2',
      category: 'Events',
      title: 'Kitchen Volunteer Mothers',
      description: 'Dedicated mothers and local community elders waking up at dawn to prepare healthy meals in massive communal pots.',
      date: 'June 28, 2026',
      photographer: 'Pastor Yosef',
      image: sundaySchoolHeroImg,
      likes: 47
    },
    {
      id: 'nut-3',
      category: 'Events',
      title: 'Shared Tables of Fellowship',
      description: 'Our dining circles model fellowship: older children serving the younger children, practicing kindness and family love.',
      date: 'June 14, 2026',
      photographer: 'Sister Martha',
      image: ethiopiaKidsMeals,
      likes: 64
    },
    {
      id: 'nut-4',
      category: 'Events',
      title: 'Fresh Fruit Distribution',
      description: 'Ensuring micronutrients and dental health: children receiving fresh bananas, oranges, and clean drinking water.',
      date: 'June 07, 2026',
      photographer: 'Deacon Samuel',
      image: christianSchoolImg,
      likes: 38
    },
    {
      id: 'nut-5',
      category: 'Events',
      title: 'Gratitude Prayer Before Dining',
      description: 'Holding hands in beautiful thanksgiving before sharing our healthy hot lunch collectively.',
      date: 'May 24, 2026',
      photographer: 'Sister Martha',
      image: ethiopiaKidsMeals,
      likes: 72
    },
    {
      id: 'nut-6',
      category: 'Events',
      title: 'Warm Milk and Bread Program',
      description: 'Early morning breakfast provided to children who walk long distances from remote neighborhoods to join us.',
      date: 'May 17, 2026',
      photographer: 'Deacon Samuel',
      image: sundaySchoolHeroImg,
      likes: 51
    },

    // WORSHIP ALBUM
    {
      id: 'wor-1',
      category: 'Events',
      title: 'Unconditional Choir Celebrations',
      description: 'Children clap, dance, and lift up songs of deep faith and uncontained joy under our Sunday School tent.',
      date: 'July 05, 2026',
      photographer: 'Deacon Samuel',
      image: ethiopiaKidsChoir,
      video: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
      likes: 67
    },
    {
      id: 'wor-2',
      category: 'Events',
      title: 'The Kebero Drumbeats',
      description: 'Traditional Ethiopian church drums guided by the local youth choir leaders, filling the halls with acoustic rhythm.',
      date: 'June 21, 2026',
      photographer: 'Pastor Yosef',
      image: sundaySchoolHeroImg,
      likes: 49
    },
    {
      id: 'wor-3',
      category: 'Events',
      title: 'Hand-clapping Harmonies',
      description: 'Beautiful close-up of pure laughter and rhythmic clapping during our spiritual choral worship section.',
      date: 'May 31, 2026',
      photographer: 'Sister Selamawit',
      image: ethiopiaKidsChoir,
      likes: 52
    },
    {
      id: 'wor-4',
      category: 'Events',
      title: 'Easter Sunday Prayer Service',
      description: 'A special candlelight service where children share prayers of hope for their families, Addis Ababa, and the world.',
      date: 'April 12, 2026',
      photographer: 'Pastor Yosef',
      image: christianSchoolImg,
      likes: 81
    },
    {
      id: 'wor-5',
      category: 'Events',
      title: 'Teaching the Traditional Chants',
      description: 'Elders passing down timeless, ancient Ethiopic spiritual melodies to a highly attentive class.',
      date: 'June 14, 2026',
      photographer: 'Deacon Samuel',
      image: ethiopiaKidsChoir,
      likes: 45
    },
    {
      id: 'wor-6',
      category: 'Events',
      title: 'Weekly Sunday Closing Blessing',
      description: 'Holding hands in a wide circle to receive the elders blessing before traveling home safely.',
      date: 'June 07, 2026',
      photographer: 'Pastor Yosef',
      image: sundaySchoolHeroImg,
      likes: 59
    },

    // SUMMER CAMP ALBUM
    {
      id: 'sc-1',
      category: 'Summer Camp',
      title: 'Campfire Worship & Fellowship',
      description: 'Evening campfire worship where children gather to sing, pray, and share stories under the open sky.',
      date: 'August 08, 2026',
      photographer: 'Sister Selamawit',
      image: ethiopiaKidsChoir,
      video: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
      likes: 44
    },
    {
      id: 'sc-2',
      category: 'Summer Camp',
      title: 'Outdoor Classroom Adventure',
      description: 'Nature-based learning sessions during summer camp, blending lessons with the beauty of the outdoors.',
      date: 'August 12, 2026',
      photographer: 'Deacon Samuel',
      image: ethiopiaKidsLearning,
      likes: 50
    },
    {
      id: 'sc-3',
      category: 'Summer Camp',
      title: 'Shared Meals in the Open',
      description: 'Campers sharing joyful meals together, building lifelong friendships around long communal tables.',
      date: 'August 15, 2026',
      photographer: 'Sister Martha',
      image: ethiopiaKidsMeals,
      likes: 55
    },
    {
      id: 'sc-4',
      category: 'Summer Camp',
      title: 'Team Games & Fun Activities',
      description: 'Running races, relay games, and group challenges that teach teamwork, courage, and pure joy.',
      date: 'August 18, 2026',
      photographer: 'Pastor Yosef',
      image: christianSchoolImg,
      likes: 42
    },
    {
      id: 'sc-5',
      category: 'Summer Camp',
      title: 'Morning Devotion in Nature',
      description: 'Rising with the sun for morning devotions, prayer, and songs of thanksgiving before the day begins.',
      date: 'August 20, 2026',
      photographer: 'Sister Selamawit',
      image: ethiopiaKidsChoir,
      likes: 47
    },
    {
      id: 'sc-6',
      category: 'Summer Camp',
      title: 'Closing Day Celebration',
      description: 'A joyful closing ceremony celebrating every child, with certificates, hugs, and happy memories.',
      date: 'August 25, 2026',
      photographer: 'Deacon Samuel',
      image: sundaySchoolHeroImg,
      likes: 60
    }
  ]);

  const handleLikePhoto = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setPhotosDatabase(prev => prev.map(p => {
      if (p.id === id) {
        return { ...p, likes: p.likes + 1 };
      }
      return p;
    }));
    // If the zoom photo is open, update its likes too
    if (zoomPhoto && zoomPhoto.id === id) {
      setZoomPhoto(prev => prev ? { ...prev, likes: prev.likes + 1 } : null);
    }
  };

  // Download the photo to the local device as a JPG file
  const handleDownloadPhoto = async (photo: GalleryPhoto, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const response = await fetch(photo.image);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${photo.title.replace(/[^a-z0-9]+/gi, '-')}.jpg`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to download photo:', err);
    }
  };

  // Every item in the open category, before the media-type or search filters.
  const categoryPhotos = useMemo(() => {
    if (!selectedCategory) return [];
    return [...adminPhotos, ...photosDatabase].filter((photo) => photo.category === selectedCategory);
  }, [adminPhotos, photosDatabase, selectedCategory]);

  // Counts for the Photos / Videos filter tabs.
  const mediaCounts = useMemo(() => {
    const videos = categoryPhotos.filter((photo) => !!photo.video).length;
    return {
      photos: categoryPhotos.length - videos,
      videos
    };
  }, [categoryPhotos]);

  // Filter by media type and search query
  const filteredPhotos = useMemo(() => {
    if (!selectedCategory) return [];
    let p = categoryPhotos.filter((photo) => {
      if (mediaFilter === 'videos' && !photo.video) return false;
      if (mediaFilter === 'photos' && photo.video) return false;      if (searchQuery.trim() === '') return true;
      const searchLower = (searchQuery || '').toLowerCase();
      return (
        (photo.title || '').toLowerCase().includes(searchLower) ||
        (photo.description || '').toLowerCase().includes(searchLower) ||
        (photo.photographer || '').toLowerCase().includes(searchLower)
      );
    });
    const pinned = p.filter(photo => photo.pinned);
    const nonPinned = p.filter(photo => !photo.pinned);
    return [...pinned, ...rotateByDay(nonPinned)];
  }, [categoryPhotos, mediaFilter, selectedCategory, searchQuery]);

  // Simulate loading older historical photographs from the server archives
  const handleLoadMore = () => {
    if (!selectedCategory) return;
    setIsLoadingMore(true);
    setTimeout(() => {
      setVisibleCount(prev => ({
        ...prev,
        [selectedCategory]: prev[selectedCategory] + 4
      }));
      setIsLoadingMore(false);
    }, 1200);
  };

  const hasMore = useMemo(() => {
    if (!selectedCategory) return false;
    return filteredPhotos.length > (visibleCount[selectedCategory] || 6);
  }, [filteredPhotos, selectedCategory, visibleCount]);

  const displayedPhotos = useMemo(() => {
    if (!selectedCategory) return [];
    const limit = visibleCount[selectedCategory] || 6;
    return filteredPhotos.slice(0, limit);
  }, [filteredPhotos, selectedCategory, visibleCount]);

  const zoomIndex = zoomPhoto
    ? displayedPhotos.findIndex((photo) => photo.id === zoomPhoto.id)
    : -1;

  const stepZoom = (delta: number) => {
    setZoomPhoto((prev) => {
      if (!prev || displayedPhotos.length < 2) return prev;
      const idx = displayedPhotos.findIndex((photo) => photo.id === prev.id);
      const base = idx >= 0 ? idx : 0;
      return displayedPhotos[(base + delta + displayedPhotos.length) % displayedPhotos.length];
    });
  };

  useEffect(() => {
    if (!zoomPhoto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setZoomPhoto(null);
        return;
      }
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      if (displayedPhotos.length < 2) return;
      e.preventDefault();
      const idx = displayedPhotos.findIndex((photo) => photo.id === zoomPhoto.id);
      const base = idx >= 0 ? idx : 0;
      const delta = e.key === 'ArrowRight' ? 1 : -1;
      setZoomPhoto(displayedPhotos[(base + delta + displayedPhotos.length) % displayedPhotos.length]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomPhoto, displayedPhotos]);

  return (
    <section className="section bg-[#F9FAFB] border-b border-slate-200/60" id="memories">
      <div className="container-app">

        {/* Section Header */}
        <div className="text-left max-w-3xl space-y-4 mb-8 sm:mb-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
            {language === 'am' ? 'የሰንበት ትምህርት ቤት የትዝታ ማዕከል' : 'Sunday School Memory Hub'}
          </h2>
          <p className="text-slate-600 text-base sm:text-lg max-w-xl font-normal leading-relaxed">
            {language === 'am' ? 'ከታች ካሉት ምድቦች ውስጥ ገብተው የክፍል ትምህርታችንን፣ የአምልኮና ቅዱስ ዝግጅቶቻችንን እንዲሁም የበጋ ካምፕ ትዝታዎቻችንን ፎቶዎችና አጫጭር ቪዲዮዎች ይመልከቱ።' : 'Click into any category below to browse photos and short video clips from our class learning, worship &amp; holy events, and summer camp memories.'}
          </p>
        </div>

        {/* Root Category Folders Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {categorySummary.map((cat) => (
            <motion.div
              key={cat.key}
              whileHover={{ y: -6, scale: 1.01 }}
              onClick={() => {
                setSelectedCategory(cat.key);
                setSearchQuery('');
                const hasPhotos = [...adminPhotos, ...photosDatabase].some(
                  (p) => p.category === cat.key && !p.video
                );
                setMediaFilter(hasPhotos ? 'photos' : 'videos');
              }}
              className="group cursor-pointer bg-white rounded-[32px] border border-slate-100 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              id={`cat-card-${cat.key}`}
            >
{/* Photo Album Cover */}
              <div className="relative aspect-4/3 overflow-hidden bg-slate-100">
                <AnimatePresence mode="popLayout">
                  <motion.img
                    key={`${cat.key}-${coverIndex[cat.key] || 0}`}
                    src={coverImage(cat.key, coverIndex[cat.key] || 0)}
                    alt={cat.title}
                    referrerPolicy="no-referrer"
                    initial={{ opacity: 0, scale: 1.06 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.7, ease: 'easeOut' }}
                    className="w-full h-full object-cover"
                  />
                </AnimatePresence>
                {cat.billboard && (
                  <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 bg-indigo-600 text-white text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full shadow-lg z-10">
                    <Tv className="w-3.5 h-3.5" />
                    {language === 'am' ? 'የመነሻ ሰሌዳ' : 'Home Billboard'}
                  </span>
                )}

                {/** Billboard cycle dots */}
                {cat.slides.length > 1 && (
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-10" aria-hidden="true">
                    {cat.slides.map((_, sIdx) => (
                      <span
                        key={sIdx}
                        className={`h-1.5 rounded-full transition-all duration-500 ${
                          (coverIndex[cat.key] || 0) % cat.slides.length === sIdx ? 'w-5 bg-white' : 'w-1.5 bg-white/50'
                        }`}
                      />
                    ))}
                  </div>
                )}

                {/* Folder Overlay Info */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent flex flex-col justify-end p-6">
                  <p className="text-[11px] text-indigo-300 font-bold uppercase tracking-widest leading-none mb-1">
                    {cat.tagline}
                  </p>
                  <h3 className="text-xl font-bold text-white tracking-tight">
                    {cat.title}
                  </h3>
                </div>
              </div>

              {/* Text Description and Entry Command */}
              <div className="p-6 text-left space-y-4 bg-white flex flex-col justify-between flex-1">
                <p className="text-sm text-slate-500 leading-relaxed">
                  {cat.description}
                </p>

                <div className="pt-4 border-t border-slate-50 flex items-center justify-between text-indigo-600 font-bold text-sm">
                  <span>{language === 'am' ? 'የፎቶ አልበም ይመልከቱ' : 'Explore Album Archive'}</span>
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-50 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Expanded Category Photo Album Modal */}
      <AnimatePresence>
        {selectedCategory && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-md flex flex-col z-50"
          >
            {/* Gallery Navbar Header */}
            <div className="border-b border-slate-200 bg-white shadow-sm py-3 px-3 sm:px-10 flex flex-col sm:flex-row sm:flex-wrap items-center justify-between gap-2 sm:gap-4">
              <div className="flex items-center gap-3 self-start sm:self-center">
                <button
                  onClick={() => setSelectedCategory(null)}
                  className="p-3.5 rounded-full bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200 transition-all flex items-center justify-center"
                  aria-label={language === 'am' ? 'ወደ ምድቦች ተመለስ' : 'Back to categories'}
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="text-left">
                  <h3 className="text-base sm:text-lg font-black text-slate-900">
                    {catLabel(selectedCategory)} {language === 'am' ? 'የፎቶ አልበም' : 'Photo Album'}
                  </h3>
                </div>
              </div>

              {/* Media Type Filter — separates videos from photos */}
              <div
                className="order-3 sm:order-none w-full sm:w-auto flex items-center gap-1 p-1 rounded-full bg-slate-100 border border-slate-200"
                role="group"
                aria-label={language === 'am' ? 'በሚዲያ አይነት አጣራ' : 'Filter by media type'}
              >
                {([
                  { key: 'photos' as MediaFilter, label: language === 'am' ? 'ፎቶዎች' : 'Photos' },
                  { key: 'videos' as MediaFilter, label: language === 'am' ? 'ቪዲዮዎች' : 'Videos' }
                ]).map((tab) => {
                  const active = mediaFilter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setMediaFilter(tab.key)}
                      aria-pressed={active}
                      className={`flex-1 sm:flex-none min-h-11 px-3.5 sm:px-4 rounded-full text-xs font-bold transition-colors ${
                        active
                          ? 'bg-white text-indigo-700 shadow-xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {tab.label}
                      <span className={`ml-1.5 tabular-nums ${active ? 'text-indigo-400' : 'text-slate-400'}`}>
                        {mediaCounts[tab.key]}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Live Album Search Box */}
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder={language === 'am' ? `በ${catLabel(selectedCategory)} ውስጥ ይፈልጉ...` : `Search in ${selectedCategory}...`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="input pl-10 pr-16"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 text-xs font-bold cursor-pointer"
                  >
                    {language === 'am' ? 'አጽዳ' : 'Clear'}
                  </button>
                )}
              </div>
            </div>

            {/* Scrollable Gallery Content Area */}
            <div className="flex-1 overflow-y-auto bg-slate-50 py-5 px-3 sm:py-10 sm:px-10">
              <div className="max-w-7xl mx-auto space-y-8">
                
                {/* Grid of Photo Cards */}
                {displayedPhotos.length === 0 ? (
                  <div className="py-20 card text-center space-y-4">
                    <div className="w-16 h-16 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto">
                      <Search className="w-7 h-7 text-slate-500" aria-hidden="true" />
                    </div>
                    <div className="space-y-1.5">
                      <p className="text-base font-bold text-slate-900">
                        {searchQuery
                          ? (language === 'am' ? 'ከፍለጋዎ ጋር የሚዛመድ ውጤት የለም' : 'No results matching your query')
                          : mediaFilter === 'videos'
                            ? (language === 'am' ? 'በዚህ ምድብ ውስጥ ቪዲዮ የለም' : 'No videos in this category yet')
                            : (language === 'am' ? 'በዚህ ምድብ ውስጥ ፎቶ የለም' : 'No photos in this category yet')}
                      </p>
                      <p className="text-sm text-slate-500 max-w-xs mx-auto">
                        {searchQuery
                          ? (language === 'am' ? 'እንደ "ምግብ"፣ "መጀመሪያ ክፍል"፣ "ዩኒፎርም" ወይም "ከበሮ" ባሉ አጠቃላይ ቃላት ይሞክሩ ወይም ፍለጋውን ያጽዱ።' : 'Try looking for general tags like "stew", "first grade", "uniform", "drums", or clear the query.')
                          : (language === 'am' ? 'ሌላ ምድብ ይሞክሩ ወይም በላይኛው ካርድ ወደ ሌላው ይለወጡ።' : 'Browse another category or switch to the other tab above.')}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
                    <AnimatePresence>
                      {displayedPhotos.map((photo) => (
                        <motion.div
                          key={photo.id}
                          layout
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          whileHover={{ y: -4 }}
                          onClick={() => setZoomPhoto(photo)}
                          className="cursor-pointer bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-xs hover:shadow-md flex flex-col text-left group"
                        >
                          {/* Media Wrapper */}
                          <div className={`relative overflow-hidden bg-slate-100 ${photo.video ? 'aspect-video sm:aspect-[9/16]' : 'aspect-4/3'}`}>
                            {photo.video ? (
                              <video
                                src={photo.video}
                                poster={photo.image}
                                controls
                                muted
                                playsInline
                                preload="metadata"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <img
                                src={photo.image}
                                alt={photo.title}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                            )}
                  {/* Click to Enlarge Hover Badge */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 to-transparent opacity-0 md:opacity-0 group-hover:opacity-100 md:group-hover:opacity-100 transition-opacity flex items-end p-4">
                    <span className="text-xs text-white font-medium bg-slate-900/80 backdrop-blur-xs px-3 py-1.5 rounded-full">
                      {language === 'am' ? 'ለማሳደምና ለማንበብ ይጫኑ' : 'Click to enlarge & read'}
                    </span>
                  </div>
                          </div>

                          {/* Info Area */}
                          <div className="p-3 sm:p-5 space-y-2 sm:space-y-3 flex-1 flex flex-col">
                            <div className="flex items-center justify-between gap-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-wide sm:tracking-wider text-slate-500">
                              <span className="flex items-center gap-1 sm:gap-1.5">
                                <Calendar className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> {photo.date}
                              </span>
                              <span className="hidden sm:flex items-center gap-1.5 truncate">
                                <User className="w-3.5 h-3.5 shrink-0" /> <span className="truncate">{photo.photographer}</span>
                              </span>
                            </div>
                            <h4 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors leading-snug line-clamp-2 sm:line-clamp-1">
                              {photo.title}
                            </h4>
                            <p className="hidden sm:block text-sm text-slate-500 line-clamp-2 leading-relaxed flex-1">
                              {photo.description}
                            </p>

                            {/* Likes Footer */}
                            <div className="pt-2 sm:pt-3 border-t border-slate-100 flex items-center justify-between">
                              <span className="hidden sm:inline text-[11px] text-slate-500">Addis Ababa Center</span>
                              <button
                                onClick={(e) => handleLikePhoto(photo.id, e)}
                                className="flex items-center gap-1.5 px-3 min-h-11 rounded-full bg-slate-100 text-orange-600 text-xs font-bold border border-slate-200 hover:bg-orange-50 hover:border-orange-200 transition-colors ml-auto"
                              >
                                <Heart className="w-3.5 h-3.5 fill-orange-500 text-orange-500" />
                                <span>{photo.likes}</span>
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                )}

                {/* Pagination / Simulate Server Load Older Photo Cards */}
                {hasMore && !searchQuery && (
                  <div className="pt-6 text-center">
                    <button
                      onClick={handleLoadMore}
                      disabled={isLoadingMore}
                      className="btn btn-primary rounded-full px-6 sm:px-8 whitespace-normal"
                    >
                      {isLoadingMore ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                          {language === 'am' ? 'ታሪካዊ መዝገቦችን በማስተካከል ላይ...' : 'Indexing Historical Archives...'}
                        </>
                      ) : (
                        language === 'am' ? 'ቀደምት ታሪካዊ ፎቶዎችን ይጫኑ' : 'Load Older Historical Photographs'
                      )}
                    </button>
                  </div>
                )}

              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full-Screen Zoom Lightbox for Specific Photo */}
      <AnimatePresence>
        {zoomPhoto && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 backdrop-blur-md">
            <div className="min-h-full flex items-start justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden border border-slate-100 text-left relative shadow-2xl my-auto"
                role="dialog"
                aria-modal="true"
              >
                {/* Close Button */}
                <button
                  onClick={() => setZoomPhoto(null)}
                  className="absolute top-4 right-4 w-11 h-11 p-0 flex items-center justify-center rounded-full bg-slate-950/70 text-white hover:bg-slate-950 transition-colors z-10"
                  aria-label={language === 'am' ? 'ፎቶውን ዝጋ' : 'Close photo'}
                >
                  <X className="w-4 h-4" />
                </button>

                {/* Media */}
                <div className="relative flex items-center justify-center w-full bg-slate-950">
                  {zoomPhoto.video ? (
                    <video
                      key={zoomPhoto.id}
                      src={zoomPhoto.video}
                      poster={zoomPhoto.image}
                      controls
                      autoPlay
                      playsInline
                      preload="metadata"
                      className="mx-auto max-h-[70vh] w-auto max-w-full object-contain bg-slate-950"
                    />
                  ) : (
                    <img
                      key={zoomPhoto.id}
                      src={zoomPhoto.image}
                      alt={zoomPhoto.title}
                      referrerPolicy="no-referrer"
                      className="max-h-[70vh] w-full object-contain bg-slate-950"
                    />
                  )}

                  {displayedPhotos.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => stepZoom(-1)}
                        className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-slate-950/65 hover:bg-slate-950 text-white flex items-center justify-center border border-white/25 shadow-lg z-20"
                        aria-label={language === 'am' ? 'ያለፈው ፎቶ' : 'Previous photo'}
                      >
                        <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => stepZoom(1)}
                        className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-slate-950/65 hover:bg-slate-950 text-white flex items-center justify-center border border-white/25 shadow-lg z-20"
                        aria-label={language === 'am' ? 'ቀጣይ ፎቶ' : 'Next photo'}
                      >
                        <ChevronRight className="w-5 h-5" aria-hidden="true" />
                      </button>
                      <span className="absolute top-3 left-1/2 -translate-x-1/2 bg-slate-950/70 text-white text-[11px] font-bold px-3 py-1 rounded-full z-20 tabular-nums">
                        {(zoomIndex >= 0 ? zoomIndex : 0) + 1} / {displayedPhotos.length}
                      </span>
                    </>
                  )}
                </div>

                {/* Details */}
                <div className="p-6 sm:p-8 space-y-5">
                  {displayedPhotos.length > 1 && (
                    <div className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:thin]">
                      {displayedPhotos.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setZoomPhoto(item)}
                          title={item.title}
                          aria-label={item.title}
                          aria-current={item.id === zoomPhoto.id}
                          className={`relative w-14 h-14 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                            item.id === zoomPhoto.id
                              ? 'border-indigo-600 opacity-100'
                              : 'border-transparent opacity-55 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={item.image}
                            alt=""
                            className="w-full h-full object-cover"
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

                  <div className="flex flex-wrap items-center gap-3">
                    <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-600 text-xs font-bold uppercase tracking-widest border border-indigo-100">
                      {catLabel(zoomPhoto.category)}
                    </span>
                    <span className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold uppercase tracking-wider">
                      <Calendar className="w-3.5 h-3.5" /> {zoomPhoto.date}
                    </span>
                    <span className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold uppercase tracking-wider">
                      <User className="w-3.5 h-3.5" /> {zoomPhoto.photographer}
                    </span>
                  </div>

                  <h3 className="text-2xl font-black text-slate-900 leading-snug">
                    {zoomPhoto.title}
                  </h3>

                  <p className="text-sm text-slate-600 leading-relaxed font-normal">
                    {zoomPhoto.description}
                  </p>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 text-sm text-slate-600">
                    <div className="font-bold text-slate-900">{language === 'am' ? 'ዝርዝሮች' : 'Details'}</div>
                    <div><span className="font-semibold text-slate-700">{language === 'am' ? 'ቀን:' : 'Date:'}</span> {zoomPhoto.date}</div>
                    <div><span className="font-semibold text-slate-700">{language === 'am' ? 'ቦታ:' : 'Location:'}</span> {language === 'am' ? 'የአዲስ አበባ ሰንበት ትምህርት ቤት፣ ኢትዮጵያ' : 'Addis Ababa Sunday School, Ethiopia'}</div>
                  </div>
                </div>

                {/* Bottom Interactive Block */}
                <div className="px-6 sm:px-8 py-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <button
                    onClick={(e) => handleLikePhoto(zoomPhoto.id, e)}
                    className="flex items-center gap-1.5 px-4 min-h-11 rounded-full bg-orange-50 text-orange-600 text-sm font-bold border border-orange-200 hover:bg-orange-100 transition-colors"
                  >
                    <Heart className="w-4 h-4 fill-orange-500 text-orange-500" />
                    <span>{zoomPhoto.likes} {language === 'am' ? 'ውዴታዎች' : 'Likes'}</span>
                  </button>
                  <button
                    onClick={(e) => handleDownloadPhoto(zoomPhoto, e)}
                    className="flex items-center gap-1.5 px-4 min-h-11 rounded-full bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700 transition-colors"
                    aria-label="Download photo"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    {language === 'am' ? 'JPG ያውርዱ' : 'Download JPG'}
                  </button>
                </div>
              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}

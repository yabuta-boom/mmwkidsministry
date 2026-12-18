import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GoalType } from '../types';
import { useLanguage } from '../LanguageContext';
import { useLockBodyScroll } from '../hooks/useLockBodyScroll';
import { sundaySchoolHeroImg, christianSchoolImg, ethiopiaKidsMeals } from '../data';
import {
  Heart, School, ShieldCheck, ArrowRight, CheckCircle2, Sparkles, Layers,
  ChevronRight, HelpCircle, Flame, Armchair, Stethoscope, Church, Music, BookMarked, Sun, X
} from 'lucide-react';

interface MoreDetailsPageProps {
  onSelectGoalToDonate?: (goal: GoalType) => void;
}

export default function MoreDetailsPage({ onSelectGoalToDonate }: MoreDetailsPageProps) {
  const { t, language } = useLanguage();
  const [activeCategoryModal, setActiveCategoryModal] = useState<GoalType | 'governance' | null>(null);
  useLockBodyScroll(!!activeCategoryModal);

  const categoriesList = [
    {
      id: 'children' as GoalType,
      number: language === 'am' ? 'ምድብ 1' : 'Category 1',
      title: language === 'am' ? 'የህፃናትና አነስተኛ ገቢ ያላቸው ቤተሰቦች ድጋፍ' : 'Direct Support for Our Children & Low-Income Families',
      subtitle: language === 'am' ? 'የእሁድ ምሳ፣ የትምህርት ቤት ክፍያ፣ አልባሳትና የቤተሰብ ድጋፍ' : 'Hot school lunches, tuition fees, uniforms, and emergency food baskets',
      icon: Heart,
      color: 'pink',
      image: ethiopiaKidsMeals,
      target: '$35,000 USD (3,500,000 ETB)',
      highlights: language === 'am' ? [
        'በ70-100 የመሿለኪያ ህፃናት መካከል እኩል 100% የሚከፋፈል',
        'ዓመታዊ የትምህርት ቤትና የምዝገባ ክፍያ መሸፈን',
        'የተሰፉ የትምህርት ቤት ደንብ ልብሶችና ጫማዎች',
        'ለተቸገሩ ወላጆች የምግብ እህልና ዘይት ድጋፍ'
      ] : [
        'Equal 100% pooled division among 70–100 Sunday school kids',
        'Annual school tuition & registration fee payment',
        'Tailored school clothes, uniforms & sturdy shoes',
        'Emergency food baskets (teff flour & oil) for struggling parents'
      ]
    },
    {
      id: 'school_build' as GoalType,
      number: language === 'am' ? 'ምድብ 2' : 'Category 2',
      title: language === 'am' ? 'የኪንግደም አካዳሚና የደቀመዝሙርነት ካምፕ ግንባታ' : 'Kingdom Academy & Discipleship Camp Build',
      subtitle: language === 'am' ? 'ቦታ መግዛትና ከፍተኛ ደረጃ ያለው ትምህርት ቤትና ካምፕ መገንባት' : 'Land acquisition & building a high-standard Christian school & camp',
      icon: School,
      color: 'indigo',
      image: christianSchoolImg,
      target: '$85,000 USD (8,500,000 ETB)',
      highlights: language === 'am' ? [
        'ቦታ መግዛትና በቤተክርስቲያን ስም ህጋዊ ካርታ ማውጣት',
        'ዘመናዊ የትምህርት ክፍሎችንና የመኝታ ካምፕ መገንባት',
        'ስነ-ምግባር ያላቸውና እግዚአብሔርን የሚፈሩ ባለሙያዎችን ማፍራት',
        'እግዚአብሔርን በሙሉ ልባቸው የሚያገለግሉ መሪዎች',
        'የተሰቀለውንና የተነሳውን ክርስቶስን የሚሰብኩ አገልጋዮች'
      ] : [
        'Land purchase & legal title registration under church name',
        'Building modern classrooms & camp dorms for homeless & local youth',
        'Raising doctors with godly manners & genuine kindness',
        'Pastors who never steal or take credit away from God',
        'Preachers who preach the Risen Christ, not money'
      ]
    },
    {
      id: 'classroom_renovation' as GoalType,
      number: language === 'am' ? 'ምድብ 3' : 'Category 3',
      title: language === 'am' ? 'የክፍል እድሳት፣ ወንበሮች፣ ጠረጴዛዎችና ኮምፒዩተሮች' : 'Classroom Renovation, Chairs, Tables & PC Equipment',
      subtitle: language === 'am' ? 'የሰንበት ትምህርት ቤት ክፍሎችን ማደስና የመማሪያ ቁሳቁሶችን ማሟላት' : 'Urgent upgrade of current church Sunday school rooms & teaching materials',
      icon: Armchair,
      color: 'amber',
      image: sundaySchoolHeroImg,
      target: '$18,000 USD (1,800,000 ETB)',
      highlights: language === 'am' ? [
        '150 ምቹ ወንበሮችና የመማሪያ ጠረጴዛዎች',
        '10 የኮምፒዩተር ስልጠና ኮምፒዩተሮች',
        'የ4 ሰንበት ትምህርት ቤት ክፍሎች ሙሉ እድሳት',
        'የህፃናት መጽሐፍ ቅዱስና የመማሪያ መጻሕፍት',
        'የኮርኒስ፣ የቅብና የኤልኢዲ መብራት እድሳት'
      ] : [
        '150 ergonomic study chairs & student table sets',
        '10 desktop PCs for computer literacy & digital learning',
        'Full renovation of 4 church Sunday school classrooms',
        'Children Bibles, textbooks & teacher curriculum guides',
        'Roof repairs, wall painting & bright LED lighting'
      ]
    },
    {
      id: 'governance' as const,
      number: language === 'am' ? 'አስተዳደርና ታማኝነት' : 'Governance & Trust',
      title: language === 'am' ? 'የገንዘብ ታማኝነትና የቤተክርስቲያን የበላይ ቁጥጥር' : 'Financial Integrity, Transparency & Board Oversight',
      subtitle: language === 'am' ? 'በየአብስራ መክብብና በቦርድ የሚደረግ የገንዘብ ቁጥጥርና ይፋዊ ሪፖርት' : 'Yeabsira Mekbib board oversight, quarterly public reports & official bank accounts',
      icon: ShieldCheck,
      color: 'slate',
      image: sundaySchoolHeroImg,
      target: language === 'am' ? '100% ታማኝ' : '100% Accountable',
      highlights: language === 'am' ? [
        'በየአብስራ መክብብና በቤተክርስቲያኗ ቦርድ የበላይነት የሚመራ',
        'የአዋሽ ባንክ አካውንት፡ 013521609275000',
        'የብርሃን ባንክ አካውንት፡ 1600160000960'
      ] : [
        'Yeabsira Mekbib & Church Board Oversight',
        'Awash Bank Account: 013521609275000',
        'Berhan Bank Account: 1600160000960'
      ]
    }
  ];

  const getDetailedInfo = (type: GoalType | 'governance') => {
    if (type === 'children') {
      return {
        title: language === 'am' ? 'ምድብ 1፡ ለህፃናትና ዝቅተኛ ገቢ ላላቸው ቤተሰቦች ቀጥተኛ ድጋፍ' : 'Category 1: Direct Support for Our Children & Low-Income Families',
        vision: language === 'am' ? 'በመሿለኪያ ሰፈር ብዙ ወላጆች ከባድ የኢኮኖሚ ችግር ገጥሟቸዋል፤ ልጆቻቸውን ለማስተማር ይቸገራሉ። ለምድብ 1 ሲለግሱ ገንዘቡ ወደ ማዕከላዊ የሰንበት ትምህርት ቤት ፈንድ ገብቶ ለሁሉም 70–100 ህፃናት 100% እኩል ይከፋፈላል። ምንም ገንዘብ አይጠፋም ወይም ወደ ሌላ አይዞርም። እያንዳንዱ ህፃን ያለ አድልዎ ተወዳጅ፣ የተመገበ፣ የለበሰና በትምህርት የቆየ ይሆናል።' : 'In the Meshualkia neighborhood, many parents face extreme economic hardship and struggle to feed or educate their children. When you donate to Category 1, your funds are gathered into a central Sunday School pool and divided 100% equally among all 70–100 kids. No money is lost or diverted. Every single child is loved, fed, clothed, and kept in school without favoritism.',
        pillars: language === 'am' ? [
          { name: '1. እኩል 100% የጋራ ክፍፍል', desc: 'እያንዳንዱ ስጦታ ተሰብስቦ ለሁሉም 70–100 የሰንበት ትምህርት ቤት ህፃናት እኩል ይከፋፈላል፤ ስለዚህ ማንም ህፃን አይቀርም።' },
          { name: '2. የትምህርት ክፍያና ምዝገባ መክፈል', desc: 'ዓመታዊ የትምህርት ቤት ምዝገባና የፈተና ክፍያዎች በቀጥታ ለትምህርት ቤቶች ይከፈላሉ፤ ህፃናት ከትምህርት አይባረሩም።' },
          { name: '3. አልባሳትና የተሰፉ ዩኒፎርሞች', desc: 'ለእያንዳንዱ ህፃን የተስፈ ዩኒፎርም፣ ሞቅ ያለ ሹራብና ጠንካራ የመራመጃ ጫማ መስጠት።' },
          { name: '4. የቤተሰብ ድንገተኛ የእርዳታ ቅርጫት', desc: 'ለችግር ላሉ ዝቅተኛ ገቢ ወላጆች አስፈላጊ የምግብ ቅርጫቶች (የተፍ፣ ዘይት፣ የንጽህና እቃዎች) መስጠት።' }
        ] : [
          { name: '1. Equal 100% Pooled Division', desc: 'Every donation is pooled together and divided equally among all 70–100 Sunday school kids, so no child is ever left out or left behind.' },
          { name: '2. School Fee & Tuition Payments', desc: 'Paying annual school registration and exam fees directly to schools so children are never expelled.' },
          { name: '3. Clothes & Tailored Uniforms', desc: 'Providing fitted school uniforms, warm sweaters, and sturdy walking shoes for every child.' },
          { name: '4. Family Emergency Relief Baskets', desc: 'Giving essential food baskets (teff flour, oil, hygiene) to struggling low-income parents.' }
        ],
        faq: language === 'am' ? [
          { q: 'ገንዘቡ እንዴት ይከፋፈላል?', a: 'ለምድብ 1 የተሰጠው ሁሉም ገንዘብ በከፍተኛ የሰንበት ትምህርት ቤት አስተማሪዎች ቁጥጥር ስር ወደ ልዩ የህፃናት ደህንነት ሂሳብ ይገባል። ለሁሉም 70–100 ህፃናት እኩል ይከፋፈላል፤ ስለዚህ ሁሉም ምግብ፣ የትምህርት ክፍያ፣ አልባሳትና የቤተሰብ ድጋፍ ያገኛል።' },
          { q: 'ተፅዕኖውን መከታተል እችላለሁ?', a: 'አዎ! ለለጋሾች የተማሪ ምዝገባ ቁጥር፣ የምግብ ክፍፍል ፎቶዎችና የክፍል እድገት የሚያሳዩ የሩብ ዓመት ሪፖርቶች ይላካሉ።' }
        ] : [
          { q: 'How is the money divided?', a: 'All money given to Category 1 enters a dedicated child welfare account overseen by Senior Sunday School Teachers. It is divided equally across all 70–100 children so everyone gets food, tuition, clothes, and family relief.' },
          { q: 'Can I track the impact?', a: 'Yes! Donors receive quarterly reports showing school enrollment numbers, meal distribution photos, and class progress.' }
        ]
      };
    }

    if (type === 'school_build') {
      return {
        title: language === 'am' ? 'ምድብ 2፡ የኪንግደም አካዳሚና የደቀመዝሙርነት ካምፕ ግንባታ' : 'Category 2: Kingdom Academy & Discipleship Camp Build',
        vision: language === 'am' ? 'የዛሬው የትምህርት ሥርዓት ሥነ ምግባርና ክርስቲያናዊ ጠባይ የሌላቸውን ዶክተሮችና የተማሩ ባለሙያዎችን እያፈራ ነው። ቋሚ መሬት ገዝተን ለጎዳና ተዳዳሪ ህፃናት፣ ለአማኞችና ላልሆኑት እንዲሁም ከሰንበት ትምህርት ቤታችን ህፃናት ጀምሮ ከፍተኛ ደረጃ ያለው የክርስትና አካዳሚና የደቀመዝሙርነት ካምፕ እየገነባን ነው። ዓላማችን ከፍ ያለ የትምህርት ደረጃ፣ አመራር፣ የችሎታ ትምህርትና መንፈሳዊ እሳት ባለው ያልተበላሸ ሥርዓተ ትምህርት እውነተኛ የክርስቶስ ወታደሮችን ማሳደግ ነው!' : 'Our world and current school systems are producing doctors and educated professionals who lack morals, manners, and godly character. We are buying permanent land and constructing a premier Christian Academy & Discipleship Camp for homeless children, non-believers, believers, and starting with our Sunday School kids. Our goal is to raise true Soldiers of Christ with an uncompromised high-standard curriculum combining academic excellence, leadership, talent classes, and spiritual fire!',
        spiritualManifesto: language === 'am' ? [
          { title: 'ጨዋና ቸር ዶክተሮች', icon: Stethoscope, desc: 'ዲፕሎማ ብቻ ሳይሆን እውነተኛ ጨዋነትና ቸርነት ያላቸውንና እግዚአብሔርን በሙሉ ልባቸው የሚያገለግሉ ዶክተሮችን ማሳደግ!' },
          { title: 'የማይሰርቁ ፓስተሮች', icon: Church, desc: 'ፈጽሞ ሌቦች ያልሆኑ፣ በንጹህ እጅ የሚጠብቁና ከእግዚአብሔር ክብርን የማይወስዱ ትሑት ፓስተሮችን ማሳደግ!' },
          { title: 'ንጹህ የአምልኮ መዘምራን', icon: Music, desc: 'ራሳቸውን የማያሳዩ፣ ራሳቸውን ውዳሴ የማይፈልጉ፣ ነገር ግን እግዚአብሔርን በመንፈስና በእውነት ለማወደስ ብቻ የሚዘምሩ መዘምራንን ማሳደግ!' },
          { title: 'የተነሳው ክርስቶስ ሰባኪዎች', icon: BookMarked, desc: 'ስለ ገንዘብ ፈጽሞ የማይሰብኩ፣ ነገር ግን ስለ እኛ የሞተውን፣ በ3ኛው ቀን የተነሳውንና ዳግም የሚመጣውን በድፍረት የሚያስተምሩ ሰባኪዎችን ማሳደግ!' },
          { title: 'የጸሎት ተዋጊዎች', icon: Flame, desc: 'ጸሎታቸው ሰማይንና ምድርን የሚያናውጥና በዚህ ዓለም እውነተኛ ለውጥ የሚያመጣ ልባቸው የተከፈተ የጸሎት ተዋጊዎችን ማሳደግ!' },
          { title: 'የእምነት ምሰሶዎች (ጴጥሮስ፣ ጳውሎስና ሐና)', icon: Sun, desc: 'እንደ ጴጥሮስ በእምነት ጠንካራ ልብ፣ እንደ ጳውሎስ ጥበበኛ ልብ፣ እንደ ሐናም በእግዚአብሔር ብቻ የማያወላውል እምነት ያላቸውን ህፃናት ማሳደግ!' }
        ] : [
          { title: 'Doctors with Manners', icon: Stethoscope, desc: 'Raising doctors who do not just have a degree, but have genuine manners, kindness, and serve God with their whole heart!' },
          { title: 'Pastors Who Don’t Steal', icon: Church, desc: 'Raising humble pastors who are NEVER thieves, who shepherd with clean hands, and NEVER take credit or glory away from God!' },
          { title: 'Pure Worship Singers', icon: Music, desc: 'Raising singers who do not show off or seek self-praise, but sing solely to praise and glorify God in spirit and truth!' },
          { title: 'Preachers of the Risen Christ', icon: BookMarked, desc: 'Raising preachers who NEVER preach about money, but boldly proclaim the One who died for us, rose on the 3rd day, and is coming back!' },
          { title: 'Prayer Warriors', icon: Flame, desc: 'Raising open-hearted prayer warriors whose prayers shake heaven and earth and affect real change in this world!' },
          { title: 'Pillars of Faith (Peter, Paul & Hannah)', icon: Sun, desc: 'Raising children with a stone-heart in faith like Peter, a wise and suited heart like Paul, and unshakeable belief in God alone like Hannah!' }
        ],
        faq: language === 'am' ? [
          { q: 'ይህንን ትምህርት ቤት ማን ይከታተላል?', a: 'ከ70–100 የሰንበት ትምህርት ቤት ህፃናታችን ይጀምራል፤ በመቀጠል ለጎዳና ተዳዳሪ ወጣቶች፣ ለአማኞችና ላልሆኑት ተደራሽ ይሆናል፤ ዓለም አቀፍ ደረጃ ያለው ትምህርትና የደቀመዝሙርነት ስልጠና ያገኛሉ።' },
          { q: 'መሬቱ በሕጋዊ መንገድ የተጠበቀ ነው?', a: 'አዎ። ሁሉም የመሬት ስምምነቶችና ይዞታዎች በኢትዮጵያ መሿለኪያ ሙሉ ወንጌል አማኞች አጥቢያ ቤተክርስቲያን ስም ይፈጸማሉ፤ በቤተክርስቲያን ሽማግሌዎችና በሕግ ተወካዮች ይቆጣጠራሉ።' }
        ] : [
          { q: 'Who will attend this school?', a: 'It starts with our 70–100 Sunday school kids, expanding to homeless youth, believers, and non-believers, giving them world-class education and discipleship.' },
          { q: 'Is the land legally secured?', a: 'Yes. All land agreements and titles are executed under Ethiopia Meshualkiya Full Gospel Believer Local Church, audited by church elders and legal representatives.' }
        ]
      };
    }

    if (type === 'classroom_renovation') {
      return {
        title: language === 'am' ? 'ምድብ 3፡ የሰንበት ትምህርት ቤት ክፍሎችና መሳሪያዎች እድሳት' : 'Category 3: Sunday School Classroom & Equipment Renovation',
        vision: language === 'am' ? 'ዋናውን የኪንግደም አካዳሚ ግቢ በምድብ 2 መገንባት ጊዜ የሚወስድ ቢሆንም፣ ህፃናታችን በተሰበሩና ብቁ ባልሆኑ የቤተክርስቲያን ክፍሎች ውስጥ መጠበቅ አይችሉም። ዛሬ የሰንበት ትምህርት ቤት ክፍሎቻችን መሰረታዊ ወንበር፣ ጠረጴዛ፣ ኮምፒውተርና መጻሕፍት ይጎድላቸዋል—ከ3 እስከ 4 ህፃናት በተሰበረ የእንጨት ወንበር ላይ ይጨመቃሉ። ምድብ 3 የ4ቱን የቤተክርስቲያን ክፍሎች ለመጠገን፣ 150 ምቹ ወንበሮችና ጠረጴዛዎችን ለመትከል፣ 10 ዴስክቶፕ ኮምፒውተሮችን ለመግዛት፣ መጽሐፍ ቅዱስን፣ መማሪያ መጻሕፍትንና የማስተማሪያ ቁሳቁሶችን ለማቅረብ አሁኑኑ ገንዘብ ይሰጣል!' : 'While building the main Kingdom Academy campus in Category 2 takes time, our children cannot wait in broken, unqualified church rooms. Today, our Sunday school rooms lack basic chairs, tables, computers, and books—3 to 4 children crowd onto broken wooden benches. Category 3 provides immediate funding to repair our 4 church classrooms, install 150 ergonomic chairs and study tables, purchase 10 desktop PCs, and provide Bibles, textbooks, and teaching supplies right now!',
        pillars: language === 'am' ? [
          { name: '1. 150 ምቹ ወንበሮችና የጥናት ጠረጴዛዎች', desc: 'የተሰበሩ የእንጨት ወንበሮችን በንጹህና ጠንካራ የተማሪ ወንበሮችና ጠረጴዛዎች መተካት።' },
          { name: '2. 10 ዴስክቶፕ ኮምፒውተሮች', desc: 'የዲጂታል ማንበብና ጽሑፍ፣ የኮምፒውተር ትምህርትና በይነተገናኝ የመማሪያ መሳሪያዎችን ማቅረብ።' },
          { name: '3. መጻሕፍት፣ መጽሐፍ ቅዱስና የማስተማሪያ ቁሳቁሶች', desc: 'የህፃናት መጽሐፍ ቅዱስ፣ የስራ ደብተሮች፣ ነጭ ሰሌዳዎችና ድምጽ ማጉያዎችን ማቅረብ።' },
          { name: '4. የክፍሎች መዋቅራዊ ጥገና', desc: 'የሚያፈሱ ጣሪያዎችን መጠገን፣ የተሰበሩ ግድግዳዎችን ማስተካከል፣ ቀለም መቀባትና ደማቅ የኤልኢዲ መብራት መትከል።' }
        ] : [
          { name: '1. 150 Ergonomic Chairs & Study Tables', desc: 'Replacing broken wooden benches with clean, sturdy student chairs and desks.' },
          { name: '2. 10 Desktop Computers / PCs', desc: 'Providing digital literacy, computer classes, and interactive learning tools.' },
          { name: '3. Textbooks, Bibles & Teaching Materials', desc: 'Providing children Bibles, student workbooks, whiteboards, and audio speakers.' },
          { name: '4. Classroom Structural Repair', desc: 'Fixing leaking roofs, repairing broken walls, painting, and installing bright LED lighting.' }
        ],
        faq: language === 'am' ? [
          { q: 'ጥገናው መቼ ይጀምራል?', a: 'እድሳቱ የ$1,000 ደረጃዎች ሲደረሱ ወዲያውኑ ይጀምራል፤ ውጤታማነትን ለማሳደግ የአካባቢው የተካኑ የቤተክርስቲያን የግንባታ ባለሙያዎች ይሳተፋሉ።' }
        ] : [
          { q: 'When will repairs begin?', a: 'Renovations begin immediately as $1,000 milestones are reached, utilizing local skilled church craftsmen to maximize efficiency.' }
        ]
      };
    }

    if (type === 'sunday_school') {
      return {
        title: language === 'am' ? 'ምድብ 4፡ የኢትዮጵያ መሿለኪያ የልጆች እና ታዳጊዎች አገልግሎት' : 'Category 4: Kids and Teen Ministry',
        vision: language === 'am'
          ? 'በአዲስ አበባ ከ100 በላይ ህፃናትን በክርስቲያናዊ ትምህርት በመስጠት፣ በትምህርት ቁሳቁሶችና ልብስ በመደገፍ እና የተወሰነ የመንግሥት አካዳሚ በመገንባት ላይ እንገኛለን። እያንዳንዱ ልጅ የክርስቲያናዊ ትምህርት ያግናል፣ የትምህርት ቁሳቁስ ያገኛል፣ የተዘጋጅበት የትምህርት ልብስ ይለበላል፣ እና ትምህርቱ በመንግሥት የተሰጠ አካዳሚ ይሆናል።'
          : 'We support more than 100 children in Addis Ababa with Christian education, school supplies and uniforms, and we run a government-accredited academy. Every child gets Christian teaching, the learning materials they need, a properly prepared school uniform, and an education the government recognises.',
        pillars: language === 'am' ? [
          { name: '1. የክርስቲያናዊ ትምህርት', desc: 'ከ100 በላይ ህፃናት የቤተመጸሐፍ ትምህርት በእያንዳንዱ እሁድ ይሰጣሉ።' },
          { name: '2. የትምህርት ቁሳቁስ', desc: 'ለእያንዳንዱ ህፃን መጽሐፍ፣ ማስተካከያ መጽሐፍና የትምህርት መሳሪያዎች ይሰጣሉ።' },
          { name: '3. የትምህርት ልብስና ጫማ', desc: 'ለእያንዳንዱ ተማሪ ተገቢ የተዘጋጀበት የትምህርት ልብስና ጫማ ይዘጋጃሉ።' },
          { name: '4. የመንግሥት አካዳሚ', desc: 'ትምህርቱ ከመንግሥት የተሰጠ የአካዳሚ ሥራ ጋር ይሰጣል፤ ስለዚህ የህፃናቱ ትምህርት በሪፖርት ይታወቃል።' }
        ] : [
          { name: '1. Christian Education', desc: 'More than 100 children receive Bible and spiritual teaching every Sunday.' },
          { name: '2. School Supplies', desc: 'Every child receives textbooks, exercise books, and learning materials.' },
          { name: '3. School Uniforms', desc: 'Every student gets a properly fitted school uniform and shoes.' },
          { name: '4. Government Accreditation', desc: 'The school holds recognition from the government, so the children’s education is fully certified.' }
        ],
        faq: language === 'am' ? [
          { q: 'መቼ ይሰጣል?', a: 'ለእያንዳንዱ ህፃን የትምህርት ቁሳቁስና የልብስ ወጪ በየሩብ አመት ይሰጣሉ።' },
          { q: 'አካዳሚው ከመንግሥት ያገኝው ነው?', a: 'አዎ። ትምህርቱ የመንግሥት የአካዳሚ ስር ይመዘገባል፤ ስለዚህ ህፃናቶቻችን ያለው ትምህርት በሪፖርት ይታወቃል።' }
        ] : [
          { q: 'When is support given?', a: 'School supplies and uniforms are provided to every child each term.' },
          { q: 'Is the academy recognised by the government?', a: 'Yes. The school is registered under government accreditation, so the children’s education is fully recognised.' }
        ]
      };
    }

    return {
      title: language === 'am' ? 'አስተዳደር፣ የገንዘብ ታማኝነትና ግልጽነት' : 'Governance, Financial Integrity & Transparency',
      vision: language === 'am' ? 'የኢትዮጵያ መሿለኪያ ሙሉ ወንጌል አማኞች አጥቢያ ቤተክርስቲያን በእያንዳንዱ ስጦታ ላይ ቅዱስ የመጽሐፍ ቅዱስ አስተዳደርን ትጠብቃለች። የተለገሰው እያንዳንዱ የኢትዮጵያ ብርና የአሜሪካ ዶላር በየአብስራ መክብብና በቤተክርስቲያኑ የገንዘብ ሽማግሌዎች ቀጥተኛ ቁጥጥር ስር በማዕከላዊ መዝገባችን ይመዘገባል።' : 'Ethiopia Meshualkiya Full Gospel Believer Local Church maintains sacred biblical stewardship over every gift. Every Ethiopian Birr and US Dollar donated is recorded in our central ledger under the direct supervision of Yeabsira Mekbib and the Church Finance Elders.',
      faq: language === 'am' ? [
        { q: 'ገንዘቡን ማን ይቆጣጠራል?', a: 'የአብስራ መክብብና፣ ከፍተኛ የሰንበት ትምህርት ቤት ዳይሬክተሮችና የቤተክርስቲያኑ ቦርድ።' }
      ] : [
        { q: 'Who oversees the funds?', a: 'Yeabsira Mekbib, Senior Sunday School Directors, and the Church Board.' }
      ]
    };
  };

  return (
    <div className="min-h-screen bg-slate-50/60 pt-4 pb-10 sm:pt-10 sm:pb-14 px-4 sm:px-6 lg:px-8 text-left">
      <div className="max-w-7xl mx-auto space-y-10">

        {/* Header Title */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <h1 className="text-2xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            {language === 'am' ? (
              <>የ<span className="text-indigo-600">3ቱ ዋና ፕሮጀክቶች</span> ዝርዝር እቅድ</>
            ) : (
              <>Comprehensive Blueprint of Our <span className="text-indigo-600">3 Core Projects</span></>
            )}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed">
            {language === 'am'
              ? 'እያንዳንዱ ስጦታ ከ3ቱ የተረጋገጡ የቤተክርስቲያን ፕሮጀክቶች ወደ አንዱ በቀጥታ ይሄዳል። ሙሉ እቅዱን፣ ወጪውንና ተፅዕኖውን ለማየት ካርዱን ይጫኑ።'
              : 'Every gift goes directly to one of our three verified church projects. Tap any card to see the full plan, costs, and impact.'}
          </p>
        </div>

        {/* Project Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-8">
          {categoriesList.map((cat) => {
            const Icon = cat.icon;
            return (
              <motion.div
                key={cat.id}
                whileHover={{ y: -5 }}
                onClick={() => setActiveCategoryModal(cat.id)}
                className={`card card-hover overflow-hidden flex flex-col justify-between cursor-pointer group border-t-4 ${
                  cat.color === 'pink' ? 'border-t-pink-500' : cat.color === 'indigo' ? 'border-t-indigo-600' : cat.color === 'amber' ? 'border-t-amber-500' : cat.color === 'emerald' ? 'border-t-emerald-600' : 'border-t-slate-700'
                }`}
              >
                <div>
                  <div className="relative h-36 sm:h-48 bg-slate-900 overflow-hidden">
                    <img
                      src={cat.image}
                      alt={cat.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-slate-950/20 to-slate-950/10" aria-hidden="true" />

                    <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-full text-sm font-bold text-slate-900 flex items-center gap-2 shadow-sm">
                      <Icon className={`w-4 h-4 ${cat.color === 'pink' ? 'text-pink-600' : cat.color === 'indigo' ? 'text-indigo-600' : cat.color === 'amber' ? 'text-amber-600' : cat.color === 'emerald' ? 'text-emerald-600' : 'text-slate-700'}`} aria-hidden="true" />
                      <span>{cat.number}</span>
                    </div>
                  </div>

                  <div className="p-4 sm:p-6 space-y-3 sm:space-y-4">
                    <div className="space-y-1.5">
                      <h3 className="text-base sm:text-lg font-black text-slate-900 leading-snug tracking-tight text-balance">{cat.title}</h3>
                      <p className="text-sm text-slate-500 font-medium leading-relaxed line-clamp-2">{cat.subtitle}</p>
                    </div>

                    <div className={`flex flex-wrap items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold ${
                      cat.color === 'pink' ? 'bg-pink-50 text-pink-700' : cat.color === 'indigo' ? 'bg-indigo-50 text-indigo-700' : cat.color === 'amber' ? 'bg-amber-50 text-amber-700' : cat.color === 'emerald' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-700'
                    }`}>
                      <span className="uppercase tracking-wider">{language === 'am' ? 'የፕሮጀክቱ ግብ' : 'Project Goal'}</span>
                      <span className="font-black text-slate-900">{cat.target}</span>
                    </div>

                    <div className="space-y-2.5">
                      <span className={`text-xs font-black uppercase tracking-wider block ${
                        cat.color === 'pink' ? 'text-pink-600' : cat.color === 'indigo' ? 'text-indigo-700' : cat.color === 'amber' ? 'text-amber-700' : cat.color === 'emerald' ? 'text-emerald-700' : 'text-slate-600'
                      }`}>
                        {language === 'am' ? 'ስጦታዎ እንዴት እንደሚውል' : 'How Your Gift Is Used'}
                      </span>
                      <ul className="space-y-2 text-sm text-slate-700 font-medium">
                        {cat.highlights.map((h, idx) => (
                          <li key={idx} className={`${idx >= 2 ? 'hidden sm:flex' : 'flex'} items-start gap-2.5`}>
                            <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${
                              cat.color === 'pink' ? 'text-pink-500' : cat.color === 'indigo' ? 'text-indigo-500' : cat.color === 'amber' ? 'text-amber-500' : cat.color === 'emerald' ? 'text-emerald-500' : 'text-slate-500'
                            }`} aria-hidden="true" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="p-4 sm:p-6 pt-0 border-t border-slate-100 flex items-center text-sm font-bold">
                  <span className={`group-hover:underline flex items-center gap-1.5 ${
                    cat.color === 'pink' ? 'text-pink-600' : cat.color === 'indigo' ? 'text-indigo-600' : cat.color === 'amber' ? 'text-amber-600' : cat.color === 'emerald' ? 'text-emerald-600' : 'text-slate-700'
                  }`}>
                    {language === 'am' ? 'ሙሉ ዝርዝሩንና ወጪውን ይመልከቱ' : 'View full details & costs'} <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* EXPANDED DETAILED MODAL */}
        <AnimatePresence>
          {activeCategoryModal && (
            <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex items-start justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-3xl max-w-2xl w-full p-4 sm:p-8 space-y-6 relative text-left shadow-pop border border-slate-100 max-h-[90dvh] overflow-y-auto my-auto"
                role="dialog"
                aria-modal="true"
              >
                <button
                  onClick={() => setActiveCategoryModal(null)}
                  className="sticky top-5 z-10 ml-auto w-11 h-11 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
                  aria-label={language === 'am' ? 'ዝርዝሩን ዝጋ' : 'Close details'}
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>

                {(() => {
                  const info = getDetailedInfo(activeCategoryModal);
                  const meta = categoriesList.find((c) => c.id === activeCategoryModal);
                  return (
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <h2 className="text-2xl font-black text-slate-900 leading-tight">{info.title}</h2>
                        {meta && (
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <span className="inline-flex items-center rounded-full bg-indigo-50 border border-indigo-100 px-3 py-1 text-xs font-black text-indigo-700">
                              {language === 'am' ? 'ግብ' : 'Goal'}: {meta.target}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                              {language === 'am' ? 'የተረጋገጠ ፕሮጀክት' : 'Verified church project'}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-2">
                        <h4 className="text-sm font-black uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-amber-500" aria-hidden="true" /> {language === 'am' ? 'ራዕይና ዓላማ' : 'Vision & Purpose'}
                        </h4>
                        <p className="text-sm text-slate-700 leading-relaxed font-normal">{info.vision}</p>
                      </div>

                      {'spiritualManifesto' in info && info.spiritualManifesto && (
                        <div className="space-y-3">
                          <h4 className="text-sm font-black uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                            <Flame className="w-4 h-4 text-amber-500" aria-hidden="true" /> {language === 'am' ? 'የመንግሥታችን ራዕይ፡ እውነተኛ የክርስቶስ ወታደሮችን ማሳደግ' : 'Our Kingdom Vision: Raising True Soldiers of Christ'}
                          </h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {info.spiritualManifesto.map((item, idx) => {
                              const ManifestoIcon = item.icon;
                              return (
                                <div key={idx} className="p-4 bg-amber-50/60 rounded-2xl border border-amber-100/80 space-y-1.5">
                                  <span className="font-bold text-sm text-slate-900 flex items-center gap-2">
                                    <ManifestoIcon className="w-4 h-4 text-amber-600" aria-hidden="true" />
                                    {item.title}
                                  </span>
                                  <p className="text-sm text-slate-600 leading-relaxed font-normal">{item.desc}</p>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {'pillars' in info && info.pillars && (
                        <div className="space-y-3">
                          <h4 className="text-sm font-black uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                            <Layers className="w-4 h-4 text-indigo-600" aria-hidden="true" /> {language === 'am' ? 'የተግባር ቁልፍ ምሰሶዎች' : 'Key Pillars of Action'}
                          </h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {info.pillars.map((item, idx) => (
                              <div key={idx} className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100/80 space-y-1">
                                <span className="font-bold text-sm text-slate-900 block">{item.name}</span>
                                <p className="text-sm text-slate-600 leading-relaxed font-normal">{item.desc}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="space-y-3">
                        <h4 className="text-sm font-black uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                          <HelpCircle className="w-4 h-4 text-emerald-600" aria-hidden="true" /> {language === 'am' ? 'ተደጋግመው የሚጠየቁ ጥያቄዎች' : 'Frequently Asked Questions'}
                        </h4>

                        <div className="space-y-2">
                          {info.faq.map((f, idx) => (
                            <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                              <span className="font-bold text-sm text-slate-900 block">{language === 'am' ? 'ጥ:' : 'Q:'} {f.q}</span>
                              <p className="text-sm text-slate-600 font-normal">{f.a}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                        <button onClick={() => setActiveCategoryModal(null)} className="btn btn-secondary">
                          {language === 'am' ? 'ማብራሪያውን ዝጋ' : 'Close Explanation'}
                        </button>

                        {activeCategoryModal !== 'governance' && onSelectGoalToDonate && (
                          <button
                            onClick={() => {
                              onSelectGoalToDonate(activeCategoryModal as GoalType);
                              setActiveCategoryModal(null);
                            }}
                            className="btn btn-primary w-full sm:w-auto whitespace-normal sm:whitespace-nowrap"
                          >
                            {language === 'am' ? 'ለዚህ ዓላማ ወደ መስጠት ይቀጥሉ' : 'Proceed to Donate to This Cause'}
                            <ArrowRight className="w-4 h-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })()}

              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}

import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'en' | 'am';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const translations: Record<Language, Record<string, string>> = {
  en: {
    // Nav & Common
    'nav.home': 'Home',
    'nav.children': 'Our Memories',
    'nav.more_details': 'More Details',
    'nav.memories': 'Memories',
    'nav.trust': 'Trust & Governance',
    'nav.contact': 'Contact Us',
    'nav.mini_menu_label': 'Visit',
    'nav.admin': 'Admin Panel',
    'nav.become_member': 'Become Member',
    'nav.join_short': 'Join',
    'nav.partner': 'Partner',
    'nav.donate': 'Donate Now',
    'nav.donate_short': 'Donate',
    'nav.brand_short': 'MMW NextGen',
    'nav.church_sub_short': 'Kids and Teen Ministry',
    'nav.church_name': 'Ethiopia Meshualkiya Full Gospel Believer Local Church',
    'nav.church_sub': 'Kids and Teen Ministry',
    'nav.cat1': 'Children & Family Care',
    'nav.cat2': 'Kingdom Academy & Camp Build',
    'nav.cat3': 'Classroom Renovation',

    // Hero
    'hero.badge': 'Ethiopia Meshualkiya Full Gospel Believer Local Church • Kids and Teen Ministry',
    'hero.title_pre': 'Investing in the',
    'hero.title_highlight': 'Next Generation',
    'hero.title_post': 'of Godly Leaders in Ethiopia',
    'hero.subtitle': 'Our plan is to support 100+ children with biblical education, school uniforms, and a dedicated Kingdom Academy in Addis Ababa as support is raised.',
    'hero.stat.raised': 'Total Seed Raised',
    'hero.stat.donors': 'Covenant Donors',
    'hero.stat.children': 'Children Cared For',
    'hero.stat.target': 'Phase 1 Target',
    'hero.btn.meet_children': 'Meet Our Children →',
    'hero.btn.view_causes': 'Explore All 3 Causes',
    'hero.announcement': '✝️ Ethiopia Meshualkiya Full Gospel Believer Local Church Sunday School: Our plan is to support 100+ children with biblical education and raise Godly leaders as support is raised!',

    // Causes summary
    'causes.title': 'Our 3 Primary Pillar Causes',
    'causes.subtitle': 'Every gift directly impacts real children, constructs permanent facilities, or upgrades learning environments.',
    'cause1.title': 'Direct Support for Children',
    'cause1.desc': '100% pooled support for hot school lunches, tuition, uniforms, shoes, and family support.',
    'cause2.title': 'Kingdom Academy & Camp',
    'cause2.desc': 'Constructing a permanent school & discipleship facility for Sunday school & youth.',
    'cause3.title': 'Classroom & Materials',
    'cause3.desc': 'Replacing broken wooden benches with 150 ergonomic desks, computers, and Bibles.',

    // Our Children Page
    'children.title': 'Our Children in Memories',
    'children.subtitle': 'A living photo memory of the children of Ethiopia Meshualkiya Full Gospel Believer Local Church Sunday School. Filter by class group to browse.',
    'children.filter.all': 'All Children (100+)',
    'children.filter.preschool': 'Class Group 1 (2-5)',
    'children.filter.elementary': 'Class Group 2 (6-12)',
    'children.filter.youth': 'Class Group 3 (13-18)',
    'children.search': 'Search child name, grade, or dream...',
    'children.sponsorship_title': 'How Child Support Works',
    'children.sponsorship_desc': 'When you sponsor or donate, funds are pooled equally so every single child gets food, clothing, and education without leaving anyone behind.',
    'children.btn.sponsor': 'Support This Child',
    'children.btn.view_story': 'Full Profile & Story',
    'children.dream': 'Dream:',
    'children.age': 'Age:',
    'children.grade': 'Grade:',
    'children.verse': 'Favorite Verse:',
    'children.hobby': 'Hobby:',
    'children.needs': 'Primary Needs:',

    // More Details Page
    'details.title': 'Detailed Strategic Project Breakdown',
    'details.subtitle': 'Complete operational transparency, budget allocations, phase timelines, and kingdom impact strategy for Ethiopia Meshualkiya Full Gospel Believer Local Church Sunday School.',
    'details.tab.cause1': '1. Children Direct Care',
    'details.tab.cause2': '2. Kingdom Academy Build',
    'details.tab.cause3': '3. Classroom & Tech Upgrade',
    'details.tab.faq': 'Frequently Asked Questions',
    'details.budget_title': 'Itemized Budget Allocation',
    'details.impact_title': 'Kingdom Impact Outcomes',

    // Memories Page
    'memories.title': 'Sunday School Photo Gallery & Memories',
    'memories.subtitle': 'Precious moments of learning, worship, hot meal programs, and fellowship at Ethiopia Meshualkiya Full Gospel Believer Local Church.',
    'memories.filter.all': 'All Memories',
    'memories.filter.education': 'Bible Education',
    'memories.filter.nutrition': 'Nutritious Meals',
    'memories.filter.worship': 'Choir & Worship',
    'memories.photo.by': 'Photo by:',

    // Contact Page
    'contact.title': 'Get In Touch & Church Banking Details',
    'contact.subtitle': 'We welcome your prayers, visits, and inquiries. Find direct bank account numbers, phone lines, and church address below.',
    'contact.location_title': 'Church Location',
    'contact.location_val': 'Kirkos Sub-City, Woreda 10, Meshualkia (100m below Astara Hotel), Addis Ababa, Ethiopia',
    'contact.phone_title': 'Direct Contact Phone',
    'contact.email_title': 'Official Email',
    'contact.bank_title': 'Official Church Bank Accounts (Ethiopia)',
    'contact.pastor_greeting_title': 'Pastoral Welcome Greeting',
    'contact.form.title': 'Send Us a Message or Inquiry',
    'contact.form.name': 'Your Full Name',
    'contact.form.email': 'Your Email Address',
    'contact.form.phone': 'Phone Number (Optional)',
    'contact.form.subject': 'Subject / Inquiry Category',
    'contact.form.message': 'Your Message / Prayer Request',
    'contact.form.btn': 'Send Message to Church Office',

    // Donation Modal & Center
    'donate.title': 'Ethiopia Meshualkiya Sunday School Giving Gateway',
    'donate.subtitle': 'Choose your donation method: Ethiopian Local Banking (CBE, Telebirr, Abyssinia) or International Card/PayPal.',
    'donate.tab.local': '🇪🇹 Ethiopian Local Banks (CBE & Telebirr)',
    'donate.tab.card': '💳 Credit Card / PayPal (USD)',
    'donate.cbe': 'Commercial Bank of Ethiopia (CBE)',
    'donate.telebirr': 'Telebirr Mobile Money',
    'donate.abyssinia': 'Bank of Abyssinia',
    'donate.copy': 'Copy Number',
    'donate.copied': 'Copied!',

    // Prayer Wall
    'prayer.title': 'Covenant Prayer Wall',
    'prayer.subtitle': 'Join with us in prayer for our Sunday school children, teachers, and kingdom building projects.',
    'prayer.placeholder': 'Share a prayer or encouraging word for Ethiopia Meshualkiya Sunday School children...',
    'prayer.btn': 'Post Prayer to Wall',

    // Footer
    'footer.mission': 'Ethiopia Meshualkiya Full Gospel Believer Local Church Sunday School is dedicated to nurturing children in the love of Jesus Christ, providing quality education and building a bright future.',
    'footer.quick_links': 'Quick Navigation',
    'footer.bank_info': 'Direct Bank Giving',
    'footer.copyright': '© Ethiopia Meshualkiya Full Gospel Believer Local Church Kids and Teen Ministry. All rights reserved.'
  },
  am: {
    // Nav & Common
    'nav.home': 'መነሻ',
    'nav.children': 'የእኛ ትዝታዎች',
    'nav.more_details': 'ተጨማሪ ዝርዝሮች',
    'nav.memories': 'ትዝታዎቻችን',
    'nav.trust': 'እምነትና አስተዳደር',
    'nav.contact': 'ያግኙን',
    'nav.mini_menu_label': 'ይጎብኙ',
    'nav.admin': 'የአስተዳዳሪ ገጽ',
    'nav.become_member': 'አባል ይሁኑ',
    'nav.join_short': 'ተቀላቀል',
    'nav.partner': 'አጋር',
    'nav.donate': 'አሁኑኑ ይለግሱ',
    'nav.donate_short': 'ለግስ',
    'nav.brand_short': 'MMW NextGen',
    'nav.church_sub_short': 'የልጆች አገልግሎት',
    'nav.church_name': 'የኢትዮጵያ መሿለኪያ ሙሉ ወንጌል አማኞች አጥቢያ ቤተክርስቲያን',
    'nav.church_sub': 'የልጆች እና ታዳጊዎች አገልግሎት',
    'nav.cat1': 'የህፃናትና ቤተሰብ ድጋፍ',
    'nav.cat2': 'የመንግሥቱ አካዳሚና ካምፕ ግንባታ',
    'nav.cat3': 'የክፍሎች እድሳት',

    // Hero
    'hero.badge': 'የኢትዮጵያ መሿለኪያ ሙሉ ወንጌል አማኞች አጥቢያ ቤተክርስቲያን • የልጆች እና ታዳጊዎች አገልግሎት',
    'hero.title_pre': 'በኢትዮጵያ ለሚነሱ',
    'hero.title_highlight': 'የእግዚአብሔር መሪዎች',
    'hero.title_post': 'ተኪ ትውልድ ላይ ኢንቨስት እናድርግ',
    'hero.subtitle': 'በአዲስ አበባ ከ100 በላይ ህፃናትን በክርስቲያናዊ ትምህርት፣ በትምህርት ቁሳቁስና ልብስ በመደገፍ እና የተወሰነ የመንግሥት አካዳሚ በመገንባት ላይ እንገኛለን።',
    'hero.stat.raised': 'የተሰበሰበ በጀት',
    'hero.stat.donors': 'የኪዳን አጋሮች',
    'hero.stat.children': 'የሚረዱ ህፃናት',
    'hero.stat.target': 'የደረጃ 1 ግብ',
    'hero.btn.meet_children': 'ልጆቻችንን ይወቁ →',
    'hero.btn.view_causes': '3ቱን ዋና ዓላማዎች ይመልከቱ',
    'hero.announcement': '✝️ የኢትዮጵያ መሿለኪያ ሙሉ ወንጌል አማኞች አጥቢያ ቤተክርስቲያን ሰንበት ትምህርት ቤት፡ ከ100 በላይ ህፃናትን በመጽሐፍ ቅዱሳዊ ትምህርት በመደገፍ የእግዚአብሔርን መሪዎች ያዘጋጃል!',

    // Causes summary
    'causes.title': '3ቱ ዋና ዋና የአገልግሎት ዘርፎቻችን',
    'causes.subtitle': 'እያንዳንዱ ስጦታ በቀጥታ የህፃናትን ህይወት ይለውጣል፣ ዘላቂ ተቋማትን ይገነባል እንዲሁም የትምህርት ክፍሎችን ያድሳል።',
    'cause1.title': 'ለህፃናት ቀጥተኛ ድጋፍ',
    'cause1.desc': '100% ለህፃናት የዕለት ምግብ፣ የትምህርት ቤት ክፍያ፣ ዩኒፎርም፣ ጫማና የቤተሰብ ድጋፍ ይውላል።',
    'cause2.title': 'የኪዳን አካዳሚና የደቀመዝሙር ካምፕ',
    'cause2.desc': 'ለሰንበት ትምህርት ቤትና ለወጣቶች ዘላቂ የትምህርትና የደቀመዝሙርነት ማዕከል መገንባት።',
    'cause3.title': 'የክፍሎችና ቁሳቁሶች',
    'cause3.desc': 'የተሰበሩ ወንበሮችን በ150 አዳዲስ ወንበሮች፣ ጠረጴዛዎች፣ ኮምፒውተሮችና መጽሐፍ ቅዱስ መተካት።',

    // Our Children Page
    'children.title': 'የልጆች ትዝታ ፎቶዎች',
    'children.subtitle': 'የኢትዮጵያ መሿለኪያ ሙሉ ወንጌል አማኞች አጥቢያ ቤተክርስቲያን ሰንበት ትምህርት ቤት ልጆች የትዝታ ፎቶዎች። በክፍል ምድብ በማጣራት ይመልከቱ።',
    'children.filter.all': 'ሁሉንም ህፃናት (100+)',
    'children.filter.preschool': 'የክፍል ምድብ 1 (2-5 ዓመት)',
    'children.filter.elementary': 'የክፍል ምድብ 2 (6-12 ዓመት)',
    'children.filter.youth': 'የክፍል ምድብ 3 (13-18 ዓመት)',
    'children.search': 'በስም፣ ክፍል ወይም በህልም ይፈልጉ...',
    'children.sponsorship_title': 'የህፃናት ድጋፍ አሰራር',
    'children.sponsorship_desc': 'በሚሰጡት ድጋፍ እያንዳንዱ ህፃን እኩል የምግብ፣ የልብስና የትምህርት ዕድል እንዲያገኝ በጋራ ይደገፋሉ።',
    'children.btn.sponsor': 'ይህንን ህፃን ይደግፉ',
    'children.btn.view_story': 'ሙሉ ታሪክና መረጃ',
    'children.dream': 'ህልም/ሙያ:',
    'children.age': 'ዕድሜ:',
    'children.grade': 'ክፍል:',
    'children.verse': 'የሚወዱት ጥቅስ:',
    'children.hobby': 'ትርፍ ጊዜ:',
    'children.needs': 'ዋና ፍላጎቶች:',

    // More Details Page
    'details.title': 'ዝርዝር የፕሮጀክትና የስትራቴጂ ማብራሪያ',
    'details.subtitle': 'የኢትዮጵያ መሿለኪያ ሙሉ ወንጌል አማኞች አጥቢያ ቤተክርስቲያን ሰንበት ትምህርት ቤት ሙሉ የበጀት ድልድል፣ የጊዜ ሰሌዳና የመንግሥቱ ተፅዕኖ ስትራቴጂ።',
    'details.tab.cause1': '1. የህፃናት ቀጥተኛ ድጋፍ',
    'details.tab.cause2': '2. የኪዳን አካዳሚ ግንባታ',
    'details.tab.cause3': '3. የክፍሎችና ቴክኖሎጂ እድሳት',
    'details.tab.faq': 'ተደጋግመው የሚጠየቁ ጥያቄዎች',
    'details.budget_title': 'የተዘረዘረ የበጀት ድልድል',
    'details.impact_title': 'የሚጠበቁ የመንግሥቱ ፍሬዎች',

    // Memories Page
    'memories.title': 'የሰንበት ትምህርት ቤት የፎቶ ጋለሪና ትዝታዎች',
    'memories.subtitle': 'በኢትዮጵያ መሿለኪያ ሙሉ ወንጌል አማኞች አጥቢያ ቤተክርስቲያን የመጽሐፍ ቅዱስ ትምህርት፣ የአምልኮ፣ የምግብ ፕሮግራም እና የሕብረት ድንቅ ጊዜያት።',
    'memories.filter.all': 'ሁሉንም ትዝታዎች',
    'memories.filter.education': 'የመጽሐፍ ቅዱስ ትምህርት',
    'memories.filter.nutrition': 'የምግብ ፕሮግራም',
    'memories.filter.worship': 'መዘምራንና አምልኮ',
    'memories.photo.by': 'ፎቶ በ:',

    // Contact Page
    'contact.title': 'ያግኙን እና የቤተክርስቲያን ባንክ ሂሳቦች',
    'contact.subtitle': 'ጸሎቶቻችሁን፣ ጉብኝቶቻችሁን እና ጥያቄዎቻችሁን በደስታ እንቀበላለን። የባንክ ሂሳቦችን፣ ስልኮችን እና አድራሻችንን ከታች ያግኙ።',
    'contact.location_title': 'የቤተክርስቲያን አድራሻ',
    'contact.location_val': 'አዲስ አበባ፣ ኪርኮስ ክፍለ ከተማ፣ ወረዳ 10፣ መሿለኪያ (ከአስታራ ሆቴል በታች 100ሜ)፣ ኢትዮጵያ',
    'contact.phone_title': 'የቀጥታ የመገናኛ ስልክ',
    'contact.email_title': 'ኦፊሴላዊ ኢሜይል',
    'contact.bank_title': 'የቤተክርስቲያኗ ኦፊሴላዊ የባንክ ሂሳቦች (ኢትዮጵያ)',
    'contact.pastor_greeting_title': 'የመጋቢው የእንኳን ደህና መጣችሁ መልእክት',
    'contact.form.title': 'መልእክት ወይም ጥያቄ ይላኩልን',
    'contact.form.name': 'ሙሉ ስምዎ',
    'contact.form.email': 'ኢሜይል አድራሻዎ',
    'contact.form.phone': 'ስልክ ቁጥር (አማራጭ)',
    'contact.form.subject': 'የጉዳዩ ዓይነት',
    'contact.form.message': 'መልእክትዎ ወይም የጸሎት ርዕስዎ',
    'contact.form.btn': 'መልእክቱን ወደ ቤተክርስቲያኑ ጽሕፈት ቤት ላክ',

    // Donation Modal & Center
    'donate.title': 'የኢትዮጵያ መሿለኪያ ሰንበት ትምህርት ቤት የልግስና ማዕከል',
    'donate.subtitle': 'የመረጡትን የመስጫ መንገድ ይምረጡ፡ የኢትዮጵያ ባንኮች (ንግድ ባንክ፣ ቴሌብር፣ አቢሲንያ) ወይም ዓለም አቀፍ ካርድ/PayPal።',
    'donate.tab.local': '🇪🇹 የኢትዮጵያ ባንኮች (ንግድ ባንክና ቴሌብር)',
    'donate.tab.card': '💳 ክሬዲት ካርድ / PayPal (USD)',
    'donate.cbe': 'የኢትዮጵያ ንግድ ባንክ (CBE)',
    'donate.telebirr': 'ቴሌብር (Telebirr)',
    'donate.abyssinia': 'አቢሲንያ ባንክ',
    'donate.copy': 'ቁጥሩን ኮፒ ያድርጉ',
    'donate.copied': 'ኮፒ ተደርጓል!',

    // Prayer Wall
    'prayer.title': 'የኪዳን ጸሎት መንደሮች',
    'prayer.subtitle': 'ለሰንበት ትምህርት ቤት ህፃናት፣ አስተማሪዎች እና ለግንባታ ፕሮጀክቶች አብረውን በጸሎት ይቁሙ።',
    'prayer.placeholder': 'ለህፃናቱ ማበረታቻ ወይም የጸሎት ቃል ያካፍሉ...',
    'prayer.btn': 'ጸሎቱን ወደ ግድግዳው ይለጥፉ',

    // Footer
    'footer.mission': 'የኢትዮጵያ መሿለኪያ ሙሉ ወንጌል አማኞች አጥቢያ ቤተክርስቲያን ሰንበት ትምህርት ቤት ህፃናትን በኢየሱስ ክርስቶስ ፍቅር ለማሳደግና ጥራት ያለው ትምህርት ለመስጠት የተጋ ነው።',
    'footer.quick_links': 'ፈጣን ማውጫ',
    'footer.bank_info': 'የባንክ ሂሳቦች',
    'footer.copyright': '© የኢትዮጵያ መሿለኪያ ሙሉ ወንጌል አማኞች አጥቢያ ቤተክርስቲያን የልጆች እና ታዳጊዎች አገልግሎት። መብቱ በህግ የተጠበቀ ነው።'
  }
};

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('app_language');
    return (saved === 'am' || saved === 'en') ? saved : 'en';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('app_language', lang);
  };

  const toggleLanguage = () => {
    const nextLang = language === 'en' ? 'am' : 'en';
    setLanguage(nextLang);
  };

  const t = (key: string): string => {
    if (translations[language] && translations[language][key]) {
      return translations[language][key];
    }
    if (translations.en[key]) {
      return translations.en[key];
    }
    return key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

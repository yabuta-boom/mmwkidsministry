import type { ActiveTab } from './components/Navigation';
import type { Language } from './LanguageContext';

const SITE_NAME = 'Ethiopia Meshualkiya Full Gospel Believer Local Church';
const SITE_URL = 'https://mmwnextgen.com/';

const PAGE_URLS: Record<ActiveTab, string> = {
  home: 'https://mmwnextgen.com/',
  children: 'https://mmwnextgen.com/children',
  more_details: 'https://mmwnextgen.com/more_details',
  contact: 'https://mmwnextgen.com/contact',
  trust: 'https://mmwnextgen.com/trust',
};

interface PageSeo {
  title: string;
  description: string;
}

const PAGE_SEO: Record<ActiveTab, Record<Language, PageSeo>> = {
  home: {
    en: {
      title: `${SITE_NAME} | Sunday School & Kids Ministry`,
      description:
        'Support 100+ children in Addis Ababa with meals, clothing, and biblical education. Help build our Kingdom Academy with Ethiopia Meshualkiya Full Gospel Believer Local Church.',
    },
    am: {
      title: `የኢትዮጵያ መሿለኪያ ሙሉ ወንጌል አማኞች አጥቢያ ቤተክርስቲያን | የልጆች አገልግሎት`,
      description:
        'በአዲስ አበባ ከ100 በላይ ህፃናትን በምግብ፣ በልብስና በመጽሐፍ ቅዱስ ትምህርት ይደግፉ። የኪዳን አካዳሚ ግንባታችንን ይደግፉ።',
    },
  },
  children: {
    en: {
      title: `Our Memories | ${SITE_NAME}`,
      description:
        'Photos and memories of the children, classes, worship, and events at Ethiopia Meshualkiya Full Gospel Believer Local Church Sunday School in Addis Ababa.',
    },
    am: {
      title: `የእኛ ትዝታዎች | የኢትዮጵያ መሿለኪያ ሙሉ ወንጌል አማኞች አጥቢያ ቤተክርስቲያን`,
      description:
        'የኢትዮጵያ መሿለኪያ ሙሉ ወንጌል አማኞች አጥቢያ ቤተክርስቲያን ሰንበት ትምህርት ቤት ልጆች የትዝታ ፎቶዎች።',
    },
  },
  more_details: {
    en: {
      title: `Projects & Causes | ${SITE_NAME}`,
      description:
        'See our three causes: direct child care, Kingdom Academy and camp construction, and classroom renovation. View budgets, plans, and how your gift helps children in Addis Ababa.',
    },
    am: {
      title: `ፕሮጀክቶችና ዓላማዎች | የኢትዮጵያ መሿለኪያ ሙሉ ወንጌል አማኞች አጥቢያ ቤተክርስቲያን`,
      description:
        'ሦስቱን የአገልግሎት ዘርፎቻችንን ይመልከቱ፡ የህፃናት ቀጥተኛ ድጋፍ፣ የኪዳን አካዳሚ ግንባታና የክፍሎች እድሳት።',
    },
  },
  contact: {
    en: {
      title: `Contact & Bank Details | ${SITE_NAME}`,
      description:
        'Contact Ethiopia Meshualkiya Full Gospel Believer Local Church in Addis Ababa. Find phone, email, church address, bank account details, and send us a message.',
    },
    am: {
      title: `ያግኙንና የባንክ ሂሳቦች | የኢትዮጵያ መሿለኪያ ሙሉ ወንጌል አማኞች አጥቢያ ቤተክርስቲያን`,
      description:
        'የኢትዮጵያ መሿለኪያ ሙሉ ወንጌል አማኞች አጥቢያ ቤተክርስቲያንን ያግኙ። ስልክ፣ ኢሜይል፣ አድራሻና የባንክ ሂሳብ መረጃ ይመልከቱ።',
    },
  },
  trust: {
    en: {
      title: `Trust & Governance | ${SITE_NAME}`,
      description:
        'How Ethiopia Meshualkiya Full Gospel Believer Local Church handles donations with transparency, oversight, and accountability for every gift.',
    },
    am: {
      title: `እምነትና አስተዳደር | የኢትዮጵያ መሿለኪያ ሙሉ ወንጌል አማኞች አጥቢያ ቤተክርስቲያን`,
      description:
        'የኢትዮጵያ መሿለኪያ ሙሉ ወንጌል አማኞች አጥቢያ ቤተክርስቲያን ስጦታዎችን በግልጽና በኃላፊነት የሚያስተዳድርበት መንገድ።',
    },
  },
};

function setMeta(selector: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    const isProperty = selector.startsWith('meta[property="');
    const name = selector.match(/"([^"]+)"/)?.[1] || '';
    if (isProperty) {
      el.setAttribute('property', name);
    } else {
      el.setAttribute('name', name);
    }
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function applyPageSeo(tab: ActiveTab, language: Language): void {
  const seo = PAGE_SEO[tab]?.[language] ?? PAGE_SEO.home.en;
  document.title = seo.title;
  document.documentElement.lang = language === 'am' ? 'am' : 'en';
  setMeta('meta[name="description"]', seo.description);
  setMeta('meta[property="og:title"]', seo.title);
  setMeta('meta[property="og:description"]', seo.description);
  setMeta('meta[name="twitter:title"]', seo.title);
  setMeta('meta[name="twitter:description"]', seo.description);
  setMeta('meta[property="og:url"]', PAGE_URLS[tab] ?? SITE_URL);

  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = PAGE_URLS[tab] ?? SITE_URL;
}

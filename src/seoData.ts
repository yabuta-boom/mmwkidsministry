export type SeoRouteKey = 'home' | 'children' | 'more_details' | 'contact' | 'trust';
export type SeoLanguage = 'en' | 'am';

export interface PageSeo {
  title: string;
  description: string;
}

export const SITE_NAME = 'Ethiopia Meshualkiya Full Gospel Believer Local Church';
export const SITE_URL = 'https://mmwnextgen.com/';

export const PAGE_URLS: Record<SeoRouteKey, string> = {
  home: 'https://mmwnextgen.com/',
  children: 'https://mmwnextgen.com/children',
  more_details: 'https://mmwnextgen.com/more_details',
  contact: 'https://mmwnextgen.com/contact',
  trust: 'https://mmwnextgen.com/trust',
};

export const PAGE_CRUMBS: Record<SeoRouteKey, string> = {
  home: 'Home',
  children: 'Our Memories',
  more_details: 'Projects & Causes',
  contact: 'Contact & Bank Details',
  trust: 'Trust & Governance',
};

export const PAGE_SEO: Record<SeoRouteKey, Record<SeoLanguage, PageSeo>> = {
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

/** Structured data for one route. Home keeps the Church + WebSite graph in index.html. */
export function buildPageJsonLd(route: SeoRouteKey): Record<string, unknown> | null {
  if (route === 'home') return null;
  const seo = PAGE_SEO[route].en;
  const url = PAGE_URLS[route];
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: seo.title,
        description: seo.description,
        isPartOf: { '@id': `${SITE_URL}#website` },
        about: { '@id': `${SITE_URL}#church` },
        inLanguage: ['en', 'am'],
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: PAGE_CRUMBS[route], item: url },
        ],
      },
    ],
  };
}

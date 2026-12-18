export type SeoRouteKey = 'home' | 'children' | 'more_details' | 'contact' | 'trust';
export type SeoLanguage = 'en' | 'am';

export interface PageSeo {
  title: string;
  description: string;
}

export interface PageImage {
  url: string;
  alt: string;
  width: number;
  height: number;
}

export const SITE_NAME = 'Ethiopia Meshualkiya Full Gospel Believer Local Church';
export const SITE_SHORT_NAME = 'MMW NextGen';
export const SITE_URL = 'https://mmwnextgen.com/';
export const SITE_LOGO = 'https://mmwnextgen.com/efgbc_logo_1637868677.png';
export const SITE_ALTERNATE_NAME = 'የኢትዮጵያ መሿለኪያ ሙሉ ወንጌል አማኞች አጥቢያ ቤተክርስቲያን';
export const SITE_DESCRIPTION =
  'Our plan is to support 100+ children at Ethiopia Meshualkiya Full Gospel Believer Local Church Sunday School with daily meals, clothing, and godly education if the needed support is raised.';
export const SITE_EMAIL = 'admin@mmwnextgen.com';
export const SITE_PHONE = '+251907082821';
export const SITE_SAME_AS = ['https://t.me/MMWsundayschool'];

export const PAGE_URLS: Record<SeoRouteKey, string> = {
  home: 'https://mmwnextgen.com/',
  children: 'https://mmwnextgen.com/children',
  more_details: 'https://mmwnextgen.com/more_details',
  contact: 'https://mmwnextgen.com/contact',
  trust: 'https://mmwnextgen.com/trust',
};

export const PAGE_CRUMBS: Record<SeoRouteKey, Record<SeoLanguage, string>> = {
  home: { en: 'Home', am: 'መነሻ' },
  children: { en: 'Our Memories', am: 'የእኛ ትዝታዎች' },
  more_details: { en: 'Projects & Causes', am: 'ፕሮጀክቶችና ዓላማዎች' },
  contact: { en: 'Contact & Bank Details', am: 'ያግኙንና የባንክ ሂሳቦች' },
  trust: { en: 'Trust & Governance', am: 'እምነትና አስተዳደር' },
};

export const PAGE_IMAGES: Record<SeoRouteKey, PageImage> = {
  home: {
    url: 'https://mmwnextgen.com/images/sunday_school_ethiopia_1783599204339.jpg',
    alt: 'Ethiopia Meshualkiya Sunday School children learning together in Addis Ababa',
    width: 1376,
    height: 768,
  },
  children: {
    url: 'https://mmwnextgen.com/images/ethiopia_kids_learning_1783601893721.jpg',
    alt: 'Children learning in a Sunday school classroom in Addis Ababa',
    width: 1200,
    height: 896,
  },
  more_details: {
    url: 'https://mmwnextgen.com/images/christian_school_building_1783599220278.jpg',
    alt: 'Kingdom Academy school building project in Addis Ababa',
    width: 1376,
    height: 768,
  },
  contact: {
    url: 'https://mmwnextgen.com/images/ethiopia_kids_meals_1783601906446.jpg',
    alt: 'Children receiving meals at Ethiopia Meshualkiya Sunday School',
    width: 1200,
    height: 896,
  },
  trust: {
    url: 'https://mmwnextgen.com/images/ethiopia_kids_choir_1783601918451.jpg',
    alt: 'Children choir at Ethiopia Meshualkiya Full Gospel Believer Local Church',
    width: 1200,
    height: 896,
  },
};

export const PAGE_SEO: Record<SeoRouteKey, Record<SeoLanguage, PageSeo>> = {
  home: {
    en: {
      title: `${SITE_NAME} | Sunday School & Kids and Teen Ministry`,
      description:
        'Our plan is to support 100+ children at Ethiopia Meshualkiya Full Gospel Believer Local Church Sunday School with daily meals, clothing, and godly education if the needed support is raised.',
    },
    am: {
      title: `የኢትዮጵያ መሿለኪያ ሙሉ ወንጌል አማኞች አጥቢያ ቤተክርስቲያን | የልጆች እና ታዳጊዎች አገልግሎት`,
      description:
        'የእኛ ዕቅድ የኢትዮጵያ መሿለኪያ ሙሉ ወንጌል አማኞች አጥቢያ ቤተክርስቲያን ሰንበት ትምህርት ቤት ከ100 በላይ ህፃናትን በዕለት ምግብ፣ በልብስና በእግዚአብሔር ትምህርት መደገፍ ነው፤ የሚያስፈልገው ድጋፍ ሲሰበሰብ።',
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

/** Structured data for one route, including the shared Church/WebSite entities. */
export function buildPageJsonLd(route: SeoRouteKey, language: SeoLanguage = 'en'): Record<string, unknown> {
  const seo = PAGE_SEO[route][language];
  const url = PAGE_URLS[route];
  const breadcrumbId = `${url}#breadcrumb`;
  const itemListElement: Record<string, unknown>[] = [
    { '@type': 'ListItem', position: 1, name: PAGE_CRUMBS.home[language], item: SITE_URL },
  ];
  if (route !== 'home') {
    itemListElement.push({ '@type': 'ListItem', position: 2, name: PAGE_CRUMBS[route][language], item: url });
  }
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['Organization', 'Church'],
        '@id': `${SITE_URL}#church`,
        name: SITE_NAME,
        alternateName: SITE_ALTERNATE_NAME,
        description: SITE_DESCRIPTION,
        url: SITE_URL,
        logo: { '@type': 'ImageObject', url: SITE_LOGO, width: 180, height: 180 },
        image: PAGE_IMAGES.home.url,
        email: SITE_EMAIL,
        telephone: SITE_PHONE,
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Kirkos Sub-City, Woreda 10, Meshualkia (100m below Astara Hotel)',
          addressLocality: 'Addis Ababa',
          addressRegion: 'Addis Ababa',
          addressCountry: 'ET',
        },
        areaServed: {
          '@type': 'Country',
          name: 'Ethiopia',
        },
        sameAs: SITE_SAME_AS,
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: SITE_PHONE,
          email: SITE_EMAIL,
          contactType: 'general',
          availableLanguage: ['en', 'am'],
        },
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}#website`,
        url: SITE_URL,
        name: SITE_NAME,
        alternateName: SITE_SHORT_NAME,
        description: SITE_DESCRIPTION,
        inLanguage: ['en', 'am'],
        publisher: { '@id': `${SITE_URL}#church` },
      },
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: seo.title,
        description: seo.description,
        isPartOf: { '@id': `${SITE_URL}#website` },
        about: { '@id': `${SITE_URL}#church` },
        inLanguage: ['en', 'am'],
        breadcrumb: { '@id': breadcrumbId },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': breadcrumbId,
        itemListElement,
      },
    ],
  };
}

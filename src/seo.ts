import type { ActiveTab } from './components/Navigation';
import type { Language } from './LanguageContext';
import { PAGE_IMAGES, PAGE_SEO, PAGE_URLS, SITE_NAME, SITE_URL, buildPageJsonLd } from './seoData';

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

function setJsonLd(tab: ActiveTab, language: Language): void {
  const script = document.head.querySelector<HTMLScriptElement>('script[type="application/ld+json"]');
  const json = JSON.stringify(buildPageJsonLd(tab, language)).replace(/</g, '\\u003c');
  if (script) {
    script.textContent = json;
    return;
  }
  const created = document.createElement('script');
  created.type = 'application/ld+json';
  created.textContent = json;
  document.head.appendChild(created);
}

export function applyPageSeo(tab: ActiveTab, language: Language): void {
  const seo = PAGE_SEO[tab]?.[language] ?? PAGE_SEO.home.en;
  const url = PAGE_URLS[tab] ?? SITE_URL;
  const image = PAGE_IMAGES[tab] ?? PAGE_IMAGES.home;
  const locale = language === 'am' ? 'am_ET' : 'en_US';
  const alternateLocale = language === 'am' ? 'en_US' : 'am_ET';

  document.title = seo.title;
  document.documentElement.lang = language === 'am' ? 'am' : 'en';
  setMeta('meta[name="description"]', seo.description);
  setMeta('meta[property="og:site_name"]', SITE_NAME);
  setMeta('meta[property="og:title"]', seo.title);
  setMeta('meta[property="og:description"]', seo.description);
  setMeta('meta[property="og:url"]', url);
  setMeta('meta[property="og:image"]', image.url);
  setMeta('meta[property="og:image:alt"]', image.alt);
  setMeta('meta[property="og:image:width"]', String(image.width));
  setMeta('meta[property="og:image:height"]', String(image.height));
  setMeta('meta[property="og:locale"]', locale);
  setMeta('meta[property="og:locale:alternate"]', alternateLocale);
  setMeta('meta[name="twitter:title"]', seo.title);
  setMeta('meta[name="twitter:description"]', seo.description);
  setMeta('meta[name="twitter:image"]', image.url);
  setMeta('meta[name="twitter:image:alt"]', image.alt);

  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = url;

  setJsonLd(tab, language);
}

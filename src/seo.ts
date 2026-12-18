import type { ActiveTab } from './components/Navigation';
import type { Language } from './LanguageContext';
import { PAGE_SEO, PAGE_URLS, SITE_URL } from './seoData';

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

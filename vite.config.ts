import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'path';
import {defineConfig, loadEnv, type HtmlTagDescriptor} from 'vite';
import {PAGE_IMAGES, PAGE_SEO, PAGE_URLS, buildPageJsonLd, type SeoRouteKey} from './src/seoData';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function replaceMeta(html: string, attr: 'name' | 'property', key: string, value: string): string {
  const re = new RegExp(`<meta\\s+${attr}="${key}"\\s+content="[^"]*"\\s*/?>`, 'i');
  const tag = `<meta ${attr}="${key}" content="${escapeHtml(value)}" />`;
  return re.test(html) ? html.replace(re, tag) : html.replace('</head>', `    ${tag}\n  </head>`);
}

function replaceJsonLd(html: string, data: Record<string, unknown>): string {
  const block = JSON.stringify(data, null, 2).replace(/</g, '\\u003c');
  const script = `<script type="application/ld+json">\n${block}\n    </script>`;
  const re = /<script type="application\/ld\+json">[\s\S]*?<\/script>/i;
  if (re.test(html)) return html.replace(re, script);
  return html.replace('</head>', `    ${script}\n  </head>`);
}

function applyRouteHtml(template: string, route: SeoRouteKey): string {
  const seo = PAGE_SEO[route].en;
  const url = PAGE_URLS[route];
  const image = PAGE_IMAGES[route];
  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(seo.title)}</title>`);
  html = replaceMeta(html, 'name', 'description', seo.description);
  html = replaceMeta(html, 'property', 'og:title', seo.title);
  html = replaceMeta(html, 'property', 'og:description', seo.description);
  html = replaceMeta(html, 'property', 'og:url', url);
  html = replaceMeta(html, 'property', 'og:image', image.url);
  html = replaceMeta(html, 'property', 'og:image:alt', image.alt);
  html = replaceMeta(html, 'property', 'og:image:width', String(image.width));
  html = replaceMeta(html, 'property', 'og:image:height', String(image.height));
  html = replaceMeta(html, 'property', 'og:locale', 'en_US');
  html = replaceMeta(html, 'property', 'og:locale:alternate', 'am_ET');
  html = replaceMeta(html, 'name', 'twitter:title', seo.title);
  html = replaceMeta(html, 'name', 'twitter:description', seo.description);
  html = replaceMeta(html, 'name', 'twitter:image', image.url);
  html = replaceMeta(html, 'name', 'twitter:image:alt', image.alt);
  html = html.replace(/<link rel="canonical" href="[^"]*"\s*\/?>/i, `<link rel="canonical" href="${url}" />`);
  return replaceJsonLd(html, buildPageJsonLd(route, 'en'));
}

function searchConsoleVerification(env: Record<string, string>) {
  return {
    name: 'mmw-search-console-verification',
    transformIndexHtml(): HtmlTagDescriptor[] {
      const tags: HtmlTagDescriptor[] = [];
      const google = env.VITE_GOOGLE_SITE_VERIFICATION?.trim();
      if (google) {
        tags.push({
          tag: 'meta',
          attrs: { name: 'google-site-verification', content: google },
          injectTo: 'head',
        });
      }
      const bing = env.VITE_BING_SITE_VERIFICATION?.trim();
      if (bing) {
        tags.push({
          tag: 'meta',
          attrs: { name: 'msvalidate.01', content: bing },
          injectTo: 'head',
        });
      }
      return tags;
    },
  };
}

function seoRoutePages() {
  return {
    name: 'mmw-seo-route-pages',
    apply: 'build' as const,
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      const indexPath = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexPath)) return;
      const template = fs.readFileSync(indexPath, 'utf8');
      const homeHtml = applyRouteHtml(template, 'home');
      fs.writeFileSync(indexPath, homeHtml);
      const routes: SeoRouteKey[] = ['children', 'more_details', 'contact', 'trust'];
      for (const route of routes) {
        const html = applyRouteHtml(homeHtml, route);
        const dir = path.join(distDir, route);
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, 'index.html'), html);
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), tailwindcss(), searchConsoleVerification(env), seoRoutePages()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      target: 'es2020',
      cssCodeSplit: true,
      modulePreload: { polyfill: false },
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return undefined;
            const match = id.match(/node_modules[\\/](?:\.pnpm[\\/])?((?:@[^\\/]+[\\/])?[^\\/]+)/);
            const pkg = match ? match[1].replace(/\\/g, '/') : '';
            if (pkg === 'react' || pkg === 'react-dom' || pkg === 'scheduler') return 'vendor-react';
            if (pkg === 'motion' || pkg === 'framer-motion' || pkg.startsWith('motion-')) return 'vendor-motion';
            if (pkg === 'lucide-react') return 'vendor-icons';
            return 'vendor';
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'path';
import {defineConfig} from 'vite';
import {PAGE_SEO, PAGE_URLS, buildPageJsonLd, type SeoRouteKey} from './src/seoData';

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

function seoRoutePages() {
  return {
    name: 'mmw-seo-route-pages',
    apply: 'build' as const,
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      const indexPath = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexPath)) return;
      const template = fs.readFileSync(indexPath, 'utf8');
      const routes: SeoRouteKey[] = ['children', 'more_details', 'contact', 'trust'];
      for (const route of routes) {
        const seo = PAGE_SEO[route].en;
        const url = PAGE_URLS[route];
        const jsonLd = buildPageJsonLd(route);
        let html = template;
        html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(seo.title)}</title>`);
        html = replaceMeta(html, 'name', 'description', seo.description);
        html = replaceMeta(html, 'property', 'og:title', seo.title);
        html = replaceMeta(html, 'property', 'og:description', seo.description);
        html = replaceMeta(html, 'property', 'og:url', url);
        html = replaceMeta(html, 'name', 'twitter:title', seo.title);
        html = replaceMeta(html, 'name', 'twitter:description', seo.description);
        html = html.replace(/<link rel="canonical" href="[^"]*"\s*\/?>/i, `<link rel="canonical" href="${url}" />`);
        if (jsonLd) {
          const block = JSON.stringify(jsonLd, null, 2).replace(/</g, '\\u003c');
          html = html.replace(
            /<script type="application\/ld\+json">[\s\S]*?<\/script>/i,
            `<script type="application/ld+json">\n${block}\n    </script>`
          );
        }
        const dir = path.join(distDir, route);
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, 'index.html'), html);
      }
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), seoRoutePages()],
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

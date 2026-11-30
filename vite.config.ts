import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { cloudflare } from '@cloudflare/vite-plugin'

/** Public pages search engines should index (the rest of the app is behind login). */
const PUBLIC_ROUTES = ['/welcome', '/login', '/signup']

/** Emits robots.txt and sitemap.xml for the site address in VITE_SITE_URL. */
function seoFiles(siteUrl: string): Plugin {
  return {
    name: 'ceepa-seo-files',
    apply: 'build',
    // Only the browser bundle gets these files, not the Worker.
    applyToEnvironment: (environment) => environment.name === 'client',
    generateBundle() {
      const today = new Date().toISOString().slice(0, 10)
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
      })
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source:
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
          PUBLIC_ROUTES.map((p) => `  <url><loc>${siteUrl}${p}</loc><lastmod>${today}</lastmod></url>`).join('\n') +
          `\n</urlset>\n`,
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const siteUrl = (env.VITE_SITE_URL || '').replace(/\/+$/, '')
  if (!/^https?:\/\/[^/]+$/.test(siteUrl)) {
    throw new Error(`VITE_SITE_URL must be the site origin, like https://ceepa.example.com (got "${siteUrl}")`)
  }
  return {
    // cloudflare(): runs worker/index.ts (the /api) inside Vite in dev and builds it for deploy.
    plugins: [react(), cloudflare(), seoFiles(siteUrl)],
  }
})

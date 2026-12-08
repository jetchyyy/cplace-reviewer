import { readFileSync } from 'node:fs'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { cloudflare } from '@cloudflare/vite-plugin'

/** Public pages search engines should index (the rest of the app is behind login). */
const PUBLIC_ROUTES = ['/welcome', '/login', '/signup', '/terms', '/privacy', '/sources']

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
        source: `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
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

const SUBJECT_FILES = ['far', 'afar', 'aud', 'tax', 'rfbt', 'mas']
/** Technician certifications: counted in the totals, but not used as "board question" samples. */
const CERT_FILES = ['ctt', 'ctb', 'cb', 'cat']
const readJson = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))

/**
 * `virtual:site-data`: the landing and login pages' numbers and sample questions,
 * worked out at build time so visitors don't download the whole question bank
 * (about 3 MB) just to see "2,041 questions".
 */
function siteData(): Plugin {
  const id = 'virtual:site-data'
  return {
    name: 'ceepa-site-data',
    resolveId: (source) => (source === id ? '\0' + id : undefined),
    load(resolved) {
      if (resolved !== '\0' + id) return
      const count = (dir: string) =>
        Object.fromEntries([...SUBJECT_FILES, ...CERT_FILES].map((f) => {
          const file = `./src/data/${dir}/${f}.json`
          this.addWatchFile(new URL(file, import.meta.url).pathname)
          return [f.toUpperCase(), (readJson(file) as unknown[]).length]
        })) as Record<string, number>
      const sum = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0)

      const questionsBySubject = count('quizzes')
      type Q = { question: string; options: string[] }
      const samples = SUBJECT_FILES.flatMap((f) =>
        (readJson(`./src/data/quizzes/${f}.json`) as Q[]).filter(
          (q) => q.question.length <= 120 && q.options.length === 4 && q.options.every((o) => o.length <= 48),
        ),
      )
      const stats = {
        questions: sum(questionsBySubject),
        questionsBySubject,
        flashcards: sum(count('flashcards')),
        lightning: sum(count('lightning')),
        glossary: sum(count('glossary')),
      }
      return `export const STATS = ${JSON.stringify(stats)};\nexport const SAMPLE_QUESTIONS = ${JSON.stringify(samples)};\n`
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
    plugins: [react(), cloudflare(), siteData(), seoFiles(siteUrl)],
  }
})

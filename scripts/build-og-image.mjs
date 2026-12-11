#!/usr/bin/env node
/**
 * Rebuilds public/og-image.png (1200x630 share card) with the live counts from src/data.
 * Run after adding content:  node scripts/build-og-image.mjs
 * Needs Google Chrome installed (uses its headless screenshot mode, no npm deps).
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const read = (p) => readFileSync(join(ROOT, p));
const json = (p) => JSON.parse(read(p).toString());
const b64 = (p, mime) => `data:${mime};base64,${read(p).toString('base64')}`;

const CPA = ['far', 'afar', 'aud', 'tax', 'rfbt', 'mas'];
const questions = CPA.reduce((n, s) => n + json(`src/data/quizzes/${s}.json`).length, 0);
const flashcards = CPA.reduce((n, s) => {
  const f = `src/data/flashcards/${s}.json`;
  return n + (existsSync(join(ROOT, f)) ? json(f).length : 0);
}, 0);
const fmt = (n) => n.toLocaleString('en-PH');
// Rounded down so the card stays true as content changes: 2,641 -> "2,600+".
const round = (n) => `${fmt(Math.floor(n / 100) * 100)}+`;

const font = (file, weight, family) =>
  `@font-face{font-family:${family};font-weight:${weight};src:url(${b64(`src/assets/fonts/${file}`, 'font/woff2')}) format('woff2')}`;

const NAVY = '#152839', ORANGE = '#ff6f07', WW = '#f9f8f3';
const meander = `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40'><path d='M4 36V4h32v24H12V12h16v8h-8' fill='none' stroke='white' stroke-opacity='.045' stroke-width='3'/></svg>`;
const key = `<svg xmlns='http://www.w3.org/2000/svg' width='32' height='28'><path d='M0 26h6V6h20v14H14v-6h6' fill='none' stroke='${ORANGE}' stroke-width='3'/></svg>`;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
${font('poppins-latin-800-normal.woff2', 800, 'Poppins')}
${font('poppins-latin-700-normal.woff2', 700, 'Poppins')}
${font('inter-latin-500-normal.woff2', 500, 'Inter')}
${font('inter-latin-700-normal.woff2', 700, 'Inter')}
*{margin:0;box-sizing:border-box}
html,body{width:1200px;height:630px;overflow:hidden}
body{background:${NAVY} url("data:image/svg+xml,${encodeURIComponent(meander)}");color:${WW};font-family:Inter;position:relative}
.band{position:absolute;left:0;right:0;bottom:0;height:28px;background:${NAVY} url("data:image/svg+xml,${encodeURIComponent(key)}") repeat-x center;border-top:2px solid ${ORANGE}}
.left{position:absolute;left:80px;top:72px;width:640px}
.logo{height:56px;display:block}
.eyebrow{margin-top:34px;font:700 18px Inter;letter-spacing:.16em;text-transform:uppercase;color:${ORANGE}}
h1{margin-top:10px;font:800 64px/1.02 Poppins;letter-spacing:-.02em}
h1 em{font-style:normal;color:${ORANGE}}
.stats{display:flex;gap:28px;margin-top:34px}
.stat b{display:block;font:800 40px Poppins;color:${WW}}
.stat span{font:500 17px Inter;color:#b7c2cc}
.pill{display:inline-block;margin-top:30px;padding:10px 18px;border-radius:999px;background:${ORANGE};color:${NAVY};font:700 18px Inter}
.card{position:absolute;right:80px;top:96px;width:330px;height:400px;border-radius:32px;background:${WW};display:flex;align-items:flex-end;justify-content:center;overflow:hidden}
.card img{width:300px;margin-bottom:-6px}
.q{position:absolute;right:300px;top:404px;width:250px;padding:16px 18px;border-radius:18px;background:#fff;color:${NAVY};box-shadow:0 18px 40px rgba(0,0,0,.35);transform:rotate(-4deg)}
.q small{font:700 12px Inter;letter-spacing:.12em;color:${ORANGE}}
.q p{font:700 16px/1.25 Inter;margin-top:4px}
.q .ok{margin-top:10px;padding:8px 10px;border-radius:10px;background:#e7f6ee;color:#11734b;font:700 14px Inter}
</style></head><body>
<div class="left">
  <img class="logo" src="${b64('src/assets/brand/logo-mono-rev.svg', 'image/svg+xml')}" alt="">
  <p class="eyebrow">CEEPA · Philippine CPALE reviewer</p>
  <h1>Practice for the CPA board, <em>every day.</em></h1>
  <div class="stats">
    <div class="stat"><b>${round(questions)}</b><span>board-style questions</span></div>
    <div class="stat"><b>${round(flashcards)}</b><span>flashcards</span></div>
    <div class="stat"><b>6</b><span>subjects, 6 games</span></div>
  </div>
  <span class="pill">Free to start · no card</span>
</div>
<div class="card"><img src="${b64('src/assets/ody/ody-core-celebrate.svg', 'image/svg+xml')}" alt=""></div>
<div class="q"><small>FAR · PFRS 16</small><p>Lease liability at commencement?</p><div class="ok">✓ Correct · explained</div></div>
<div class="band"></div>
</body></html>`;

const dir = mkdtempSync(join(tmpdir(), 'og-'));
const page = join(dir, 'og.html');
writeFileSync(page, html);
const out = join(ROOT, 'public/og-image.png');
execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--window-size=1200,630', `--screenshot=${out}`, `file://${page}`], { stdio: 'ignore' });
console.log(`og-image.png: ${round(questions)} questions, ${round(flashcards)} flashcards`);

#!/usr/bin/env node
// Audita Lighthouse contra uma URL já servida (build de produção) e falha
// (exit code 1) se Performance, Acessibilidade ou SEO ficarem abaixo do
// limiar exigido pelo Épico 4. Reaproveita o Chromium já baixado pelo
// Playwright em vez de depender de um Chrome do sistema.
import { chromium } from '@playwright/test';
import { launch } from 'chrome-launcher';
import lighthouse from 'lighthouse';

const url = process.argv[2] ?? 'http://localhost:3000/';
const THRESHOLD = 90;
// Épico 48 (decisão do founder, 10/12/2026): Performance ≥ 85, não 90. O núcleo do antd
// (ConfigProvider, CSS-in-JS, Button) — escolhido para o app inteiro (Q5) — custa ~100 kB gzip
// antes do LCP; a landing mede 88–92. Acessibilidade e SEO seguem ≥ 90. A Fase 6 tenta recuperar.
const PERFORMANCE_THRESHOLD = 85;
const CATEGORIES = ['performance', 'accessibility', 'seo'];

const chrome = await launch({
  chromePath: chromium.executablePath(),
  chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu'],
});

try {
  const result = await lighthouse(url, {
    port: chrome.port,
    output: 'json',
    onlyCategories: CATEGORIES,
    formFactor: 'mobile',
    screenEmulation: { mobile: true, width: 375, height: 667, deviceScaleFactor: 2 },
  });

  const { categories } = result.lhr;
  let failed = false;

  console.log(`\nLighthouse — ${url}\n`);
  for (const key of CATEGORIES) {
    const score = Math.round(categories[key].score * 100);
    const threshold = key === 'performance' ? PERFORMANCE_THRESHOLD : THRESHOLD;
    const status = score >= threshold ? 'OK ' : 'FAIL';
    if (score < threshold) failed = true;
    console.log(`  [${status}] ${categories[key].title}: ${score} (mín. ${threshold})`);
  }
  console.log('');

  if (failed) {
    console.error('Uma ou mais categorias ficaram abaixo do limiar.');
    process.exitCode = 1;
  }
} finally {
  await chrome.kill();
}

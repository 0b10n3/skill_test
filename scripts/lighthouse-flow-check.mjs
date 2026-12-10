#!/usr/bin/env node
// Audita Lighthouse nas 4 rotas públicas dirigindo um navegador real pelo
// fluxo completo (Landing → Quiz → Lead → Resultado) via Puppeteer, usando a
// User Flow API do Lighthouse.
//
// /lead e /resultado redirecionam para "/" quando acessados a frio (sem ter
// passado pelo quiz — guarda contra dado fictício/vazio), então um
// lighthouse(url) comum nunca veria o conteúdo real dessas páginas. Em vez
// disso, medimos a TRANSIÇÃO client-side que leva a cada uma delas via
// flow.startTimespan()/endTimespan() — é também a forma correta de medir
// performance de uma navegação client-side (não há "carregamento de página"
// tradicional para essas rotas em uso real, elas só existem depois de
// interação). "/" e "/quiz" são navegáveis diretamente, então usam
// flow.navigate() normal (dá métricas completas de carregamento).
import { chromium as playwrightChromium } from '@playwright/test';
import { launch } from 'chrome-launcher';
import { startFlow } from 'lighthouse';
import puppeteer from 'puppeteer-core';
import content from '../content/questions.json' with { type: 'json' };

const BASE_URL = process.argv[2] ?? 'http://localhost:3000';
// Épico 19: tema claro/escuro é um argumento explícito, não uma segunda
// rodada implícita — o app resolve o tema via `prefers-color-scheme`
// quando não há preferência salva (next-themes, defaultTheme="system"),
// então forçamos a media feature ANTES de navegar, sem tocar em
// localStorage/cookies (equivalente ao que o usuário real vê no primeiro
// acesso, por tema do SO).
const COLOR_SCHEME = process.argv[3] === 'dark' ? 'dark' : 'light';
const THRESHOLD = 90;
// Épico 48 (decisão do founder, 10/12/2026): Performance ≥ 85, não 90. O núcleo do antd
// (ConfigProvider, CSS-in-JS, Button) — escolhido para o app inteiro (Q5) — custa ~100 kB gzip
// antes do LCP; a landing mede 88–92. Acessibilidade e SEO seguem ≥ 90. A Fase 6 tenta recuperar.
const PERFORMANCE_THRESHOLD = 85;
// Épico 21: SEO da home é o critério mais estrito da spec ("SEO ≥ 95 na
// home"). As demais categorias na home seguem o THRESHOLD geral (90).
const HOME_SEO_THRESHOLD = 95;
const CATEGORIES = ['performance', 'accessibility', 'best-practices', 'seo'];

// Épico 21 manda `/quiz`, `/lead` e `/resultado` terem `robots: noindex` —
// e o próprio audit "is-crawlable" do Lighthouse SEO reprova qualquer
// página noindex por definição (é exatamente o que ele existe para
// checar). Cobrar SEO ≥ 90 nessas 3 rotas contradiria a própria regra de
// indexação que o épico pede; a spec de fato só exige SEO na home
// ("Lighthouse na home ... SEO ≥ 95"). O score ainda é IMPRESSO para as
// 3 rotas (visibilidade), só não conta como falha de gate.
const NOINDEX_STEP_NAMES = new Set([
  '/quiz',
  '/lead (a11y/best-practices/seo)',
  '/resultado (a11y/best-practices/seo)',
]);

const seniorityQuestion = content.find((q) => q.type === 'seniority');

async function clickRadioWithText(page, text) {
  const labels = await page.$$('label');
  for (const label of labels) {
    const labelText = await label.evaluate((el) => el.textContent?.trim());
    if (labelText === text.trim()) {
      const radio = await label.$('input[type="radio"]');
      await radio.click();
      return;
    }
  }
  throw new Error(`Opção com texto "${text}" não encontrada`);
}

// Épico 48: o botão é o SyntaxisButton do DS — achado pelo texto, habilitado.
async function clickNext(page) {
  const handle = await page.waitForFunction(
    () =>
      [...document.querySelectorAll('button')].find(
        (b) => b.textContent?.trim() === 'Próxima' && !b.disabled,
      ),
    { timeout: 10_000 },
  );
  await handle.asElement().click();
}

async function runFlow() {
  const chrome = await launch({
    chromePath: playwrightChromium.executablePath(),
    chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu'],
  });

  const browser = await puppeteer.connect({ browserURL: `http://localhost:${chrome.port}` });
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844 });
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: COLOR_SCHEME }]);

  const flow = await startFlow(page, { name: 'Syntaxis Skill Check — fluxo completo' });

  try {
    await flow.navigate(`${BASE_URL}/`, { name: '/ (landing)' });

    await flow.navigate(`${BASE_URL}/quiz`, { name: '/quiz' });
    await page.waitForSelector('[data-slot="card-title"]', { timeout: 10_000 });

    await clickRadioWithText(page, seniorityQuestion.options[0].text);
    await clickNext(page);

    // 15 perguntas de conhecimento do blueprint v2 (Épico 10) — sem
    // pergunta de autoavaliação (removida do banco v2).
    for (let i = 0; i < 15; i += 1) {
      await page.waitForSelector('[data-slot="card-title"]', { timeout: 10_000 });
      const firstRadio = await page.$('input[type="radio"]');
      await firstRadio.click();

      const isLastQuestion = i === 14;
      if (isLastQuestion) {
        await flow.startTimespan({ name: 'transição /quiz → /lead' });
        await clickNext(page);
        await page.waitForFunction(() => location.pathname === '/lead', { timeout: 10_000 });
        await page.waitForSelector('#lead-name', { timeout: 10_000 });
        await flow.endTimespan();
        await flow.snapshot({ name: '/lead (a11y/best-practices/seo)' });
      } else {
        await clickNext(page);
      }
    }

    await page.type('#lead-name', 'QA Lighthouse Flow');
    await page.type('#lead-email', `qa-lighthouse-${Date.now()}@example.com`);
    await page.click('#lead-optin');

    await flow.startTimespan({ name: 'transição /lead → /resultado (inclui POST /api/submit)' });
    await page.click('button[type="submit"]');
    await page.waitForFunction(() => location.pathname === '/resultado', { timeout: 15_000 });
    await page.waitForSelector('[data-testid="score-geral"]', { timeout: 10_000 });
    await flow.endTimespan();
    await flow.snapshot({ name: '/resultado (a11y/best-practices/seo)' });

    // Épico 44: página final, indexável — SEO ≥ 95 como a home.
    await flow.navigate(`${BASE_URL}/newsletter`, { name: '/newsletter' });
  } catch (error) {
    await browser.disconnect();
    await chrome.kill();
    throw error;
  }

  const flowResult = await flow.createFlowResult();
  await browser.disconnect();
  await chrome.kill();
  return flowResult;
}

// Cada modo de coleta do Lighthouse só produz um subconjunto válido de
// categorias — as demais aparecem com score 0/null e não são um resultado
// real, não devem ser tratadas como falha.
const CATEGORIES_BY_GATHER_MODE = {
  navigation: CATEGORIES,
  timespan: ['performance', 'best-practices'],
  snapshot: ['accessibility', 'best-practices', 'seo'],
};

function printAndCheck(flowResult) {
  let anyFailed = false;

  console.log(`\nLighthouse User Flow — ${BASE_URL} — tema ${COLOR_SCHEME}\n`);

  for (const step of flowResult.steps) {
    console.log(`## ${step.name} (${step.lhr.gatherMode})`);
    const relevantCategories = CATEGORIES_BY_GATHER_MODE[step.lhr.gatherMode] ?? CATEGORIES;

    for (const key of CATEGORIES) {
      if (!relevantCategories.includes(key)) continue;
      const category = step.lhr.categories[key];
      if (!category || category.score === null) {
        console.log(`  [--] ${key}: sem score`);
        continue;
      }
      const score = Math.round(category.score * 100);
      const isSeoOnNoindexRoute = key === 'seo' && NOINDEX_STEP_NAMES.has(step.name);
      const threshold =
        key === 'seo' && ['/ (landing)', '/newsletter'].includes(step.name)
          ? HOME_SEO_THRESHOLD
          : key === 'performance'
            ? PERFORMANCE_THRESHOLD
            : THRESHOLD;
      const passed = score >= threshold;

      if (isSeoOnNoindexRoute) {
        // Informativo, não é gate — ver NOINDEX_STEP_NAMES acima.
        console.log(`  [--] ${category.title}: ${score} (noindex — não é gate)`);
        continue;
      }

      const status = passed ? 'OK ' : 'FAIL';
      if (!passed) anyFailed = true;
      console.log(`  [${status}] ${category.title}: ${score}`);
      if (!passed) {
        // Lista as auditorias que derrubaram a categoria — sem isso, a falha não diz o que corrigir.
        for (const ref of category.auditRefs) {
          const audit = step.lhr.audits[ref.id];
          if (ref.weight > 0 && audit?.score !== null && audit?.score < 1) {
            console.log(`         - ${ref.id}: ${audit.title}`);
          }
        }
      }
    }
    // Épico 47: LCP e CLS das navegações, para comparar com a linha de base (informativo).
    if (step.lhr.gatherMode === 'navigation') {
      const lcp = step.lhr.audits['largest-contentful-paint']?.numericValue;
      const cls = step.lhr.audits['cumulative-layout-shift']?.numericValue;
      if (lcp !== undefined) console.log(`  [--] LCP: ${Math.round(lcp)} ms`);
      if (cls !== undefined) console.log(`  [--] CLS: ${cls.toFixed(3)}`);
    }
    console.log('');
  }

  if (anyFailed) {
    console.error('Uma ou mais categorias, em uma ou mais rotas, ficaram abaixo do limiar.');
    process.exitCode = 1;
  }
}

const flowResult = await runFlow();
printAndCheck(flowResult);

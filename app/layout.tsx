import type { Metadata } from 'next';
import { Analytics as VercelAnalytics } from '@vercel/analytics/next';
import { SpeedInsights as VercelSpeedInsights } from '@vercel/speed-insights/next';
import { preload } from 'react-dom';
import { AnalyticsProvider } from '@/components/analytics/AnalyticsProvider';
import { ConsentBanner } from '@/components/analytics/ConsentBanner';
import { SiteHeader } from '@/components/site-header';
import { Providers } from '@/components/providers';
import { QuizAnswersProvider } from '@/lib/quiz-context';
import { getSiteUrl } from '@/lib/site-url';
import './globals.css';
// Preload só das duas variáveis da primeira dobra (o h1 do LCP é Jakarta). O Plex chega pelo CSS.
// Preload só do que pinta a primeira dobra: as duas variáveis e o Plex dos números.
const FONTES = ['plus-jakarta-sans-latin-wght.woff2', 'inter-latin-wght.woff2'];

/*
 * Tema no primeiro paint (antes do React): grava `data-theme` em <html> a partir da escolha salva
 * pelo SyntaxisThemeProvider (`syntaxis-color-scheme`). Sem escolha, o CSS do pacote segue o
 * sistema (prefers-color-scheme). Migra a chave antiga do next-themes (`theme`) uma vez.
 */
const TEMA_SEM_FLASH = `try{var k='syntaxis-color-scheme',s=localStorage,p=s.getItem(k),o=s.getItem('theme');if(!p&&(o==='light'||o==='dark')){s.setItem(k,o);p=o}if(o!==null)s.removeItem('theme');if(p==='light'||p==='dark')document.documentElement.dataset.theme=p}catch(e){}`;

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: 'Syntaxis Skill Check',
  description:
    'Descubra seu nível técnico em finanças em alguns minutos — avaliação adaptativa por senioridade.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Fontes servidas do repo (public/fonts, @font-face em globals.css — Épico 39): o build não
  // depende mais do Google Fonts. Preload dos quatro arquivos, como o next/font fazia.
  for (const arquivo of FONTES) {
    preload(`/fonts/${arquivo}`, { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' });
  }
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: TEMA_SEM_FLASH }} />
      </head>
      <body>
        <Providers>
          <SiteHeader />
          <QuizAnswersProvider>{children}</QuizAnswersProvider>
          <AnalyticsProvider />
          <ConsentBanner />
        </Providers>
        {/*
          Vercel Web Analytics + Speed Insights: produto nativo da
          plataforma (não um SDK de terceiros como GA4/Meta) — sem
          cookies, sem PII, sem tracking entre sites (documentação da
          Vercel). Por isso ficam FORA do gate de consentimento LGPD do
          AnalyticsProvider acima, que existe especificamente para GA4 e
          Meta Pixel. Cada componente já faz nada em ambiente local/dev
          por padrão; em produção na Vercel, ativa automaticamente sem
          nenhuma variável de ambiente própria.
        */}
        <VercelAnalytics />
        <VercelSpeedInsights />
      </body>
    </html>
  );
}

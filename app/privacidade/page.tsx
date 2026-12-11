import type { Metadata } from 'next';
import { Eyebrow } from '@/components/brand/Eyebrow';
import { SiteFooter } from '@/components/site-footer';
import css from './privacidade.module.css';

export const metadata: Metadata = {
  title: 'Política de Privacidade — Syntaxis Skill Check',
  description: 'Como o Syntaxis Skill Check trata dados pessoais, cookies e consentimento.',
  alternates: { canonical: '/privacidade' },
};

/**
 * Política de privacidade (Épico 21 — link exigido pelo banner de
 * consentimento, components/analytics/ConsentBanner.tsx). Conteúdo restrito
 * ao que é verificável neste repositório: o que a aplicação de fato coleta
 * e por quê, e como o consentimento funciona. Dados de identificação legal
 * da Syntaxis (razão social, CNPJ, canal formal de contato/DPO) e prazos de
 * retenção definitivos são decisão do founder — documentado como pendência
 * manual em GOLIVE.md, não inventados aqui.
 */
export default function PrivacidadePage() {
  return (
    <>
      <main className={css.main}>
        <div>
          <Eyebrow>Política de privacidade</Eyebrow>
          <h1 className={css.h1}>Como tratamos os seus dados no Syntaxis Skill Check</h1>
        </div>

        <div className={css.body}>
          <p>
            Esta página descreve o que o Syntaxis Skill Check coleta durante a avaliação (
            <code className={css.code}>/</code>, <code className={css.code}>/quiz</code>,{' '}
            <code className={css.code}>/lead</code>, <code className={css.code}>/resultado</code> e{' '}
            <code className={css.code}>/newsletter</code>) e como o seu consentimento controla essa
            coleta.
          </p>

          <div className={css.sec}>
            <h2 className={css.h2}>O que coletamos, e só depois do seu aceite</h2>
            <p className={css.muted}>
              Antes de você aceitar o banner de cookies, nenhuma requisição sai para Google
              Analytics ou Meta (Facebook) — os scripts dessas duas ferramentas só carregam depois
              do aceite explícito. Uma vez aceito, usamos:
            </p>
            <ul className={css.list}>
              <li>
                <strong className={css.fg}>Google Analytics 4</strong> — páginas visitadas e eventos
                de uso do diagnóstico (início do quiz, pergunta respondida, conclusão, envio de
                lead, visualização do resultado). Os parâmetros desses eventos nunca incluem seu
                nome, e-mail ou telefone.
              </li>
              <li>
                <strong className={css.fg}>Meta Pixel</strong> — os mesmos eventos de funil, para
                medir a eficácia de campanhas de anúncio. Mesma regra: nenhum parâmetro de evento
                carrega dado pessoal identificável.
              </li>
            </ul>
          </div>

          <div className={css.sec}>
            <h2 className={css.h2}>
              Nome e e-mail (formulário de <code className={css.code}>/lead</code>)
            </h2>
            <p className={css.muted}>
              Se você preenche o formulário para ver seu resultado, seu nome e e-mail são
              processados pelo nosso provedor de e-mail transacional (MailerLite) para gerar o seu
              relatório e, caso você opte por isso explicitamente no formulário, para receber
              conteúdo da Syntaxis. Esse envio é independente do consentimento de analytics acima —
              é necessário para a própria entrega do resultado que você pediu.
            </p>
          </div>

          <div className={css.sec}>
            <h2 className={css.h2}>Seu controle sobre o consentimento</h2>
            <p className={css.muted}>
              A escolha feita no banner fica salva no seu navegador (armazenamento local) e vale até
              você limpar os dados do site ou trocar de dispositivo. Recusar não impede o uso do
              diagnóstico — apenas desativa a medição de analytics/anúncios. Para mudar a escolha a
              qualquer momento, use o botão &ldquo;Preferências de cookies&rdquo; no rodapé.
            </p>
          </div>

          <div className={css.sec}>
            <h2 className={css.h2}>Contato</h2>
            <p className={css.muted}>
              Canal de contato para questões de privacidade e exercício de direitos sob a LGPD: a
              definir pelo founder antes do lançamento em produção (ver GOLIVE.md).
            </p>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

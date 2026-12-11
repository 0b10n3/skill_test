'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Checkbox } from 'antd';
import { BentoCard, SyntaxisButton, SyntaxisField, SyntaxisTextInput } from '@syntaxis/antd-theme';
import { track } from '@/lib/analytics/track';
import { useQuizAnswers } from '@/lib/quiz-context';
import { leadSchema } from '@/lib/validations';
import type { SubmitResult } from '@/lib/types';
import css from './LeadForm.module.css';

interface LeadFormProps {
  seniorityLabel: string;
}

export function LeadForm({ seniorityLabel }: LeadFormProps) {
  const router = useRouter();
  const { answers, setResult } = useQuizAnswers();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [optIn, setOptIn] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitError(null);

    const parsed = leadSchema.safeParse({ name, email, optIn });
    if (!parsed.success) {
      const errors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        errors[String(issue.path[0])] = issue.message;
      }
      setFieldErrors(errors);
      // No celular os erros podem empurrar o formulário para fora da tela: o foco leva ao primeiro.
      const primeiro = parsed.error.issues[0]?.path[0];
      document
        .getElementById(primeiro === 'optIn' ? 'lead-optin' : `lead-${String(primeiro)}`)
        ?.focus();
      return;
    }
    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ answers, lead: parsed.data }),
      });

      if (!response.ok) {
        setSubmitError('Não foi possível enviar suas respostas. Tente novamente.');
        setIsSubmitting(false);
        return;
      }

      const result: SubmitResult = await response.json();
      setResult(result, parsed.data.email);
      track('lead_submitted', { nivel: result.seniority });
      router.push('/resultado');
    } catch {
      setSubmitError('Erro de conexão. Verifique sua internet e tente novamente.');
      setIsSubmitting(false);
    }
  }

  return (
    <BentoCard as="section" surface="white" radius="xl" padding="lg" className={css.card}>
      {/* h1 real — /lead é a única "página" desse passo do funil (Épico 21: 1 h1 por rota).
          data-slot="card-title" é o seletor dos specs E2E para "a página do card carregou". */}
      <h1 data-slot="card-title" className={css.title}>
        Seu diagnóstico está pronto.
      </h1>
      <p className={css.muted}>
        Informe seu nome e e-mail para ver o relatório: radar das 5 dimensões, suas 2 prioridades e
        o gabarito comentado.
      </p>
      <form onSubmit={handleSubmit} className={css.form} noValidate>
        <div className={css.seniority}>
          <span className={css.muted}>Seu momento no mercado</span>
          <p className={css.seniorityValue}>{seniorityLabel}</p>
        </div>

        <SyntaxisField id="lead-name" label="Nome" error={fieldErrors.name}>
          {({ id, ariaInvalid, ariaDescribedBy }) => (
            <SyntaxisTextInput
              id={id}
              name="name"
              autoComplete="name"
              value={name}
              onChange={setName}
              ariaInvalid={ariaInvalid}
              ariaDescribedBy={ariaDescribedBy}
            />
          )}
        </SyntaxisField>

        <SyntaxisField id="lead-email" label="E-mail" error={fieldErrors.email}>
          {({ id, ariaInvalid, ariaDescribedBy }) => (
            <SyntaxisTextInput
              id={id}
              name="email"
              type="email"
              autoComplete="email"
              enterKeyHint="go"
              identifier
              value={email}
              onChange={setEmail}
              ariaInvalid={ariaInvalid}
              ariaDescribedBy={ariaDescribedBy}
            />
          )}
        </SyntaxisField>

        <div>
          <Checkbox
            id="lead-optin"
            checked={optIn}
            onChange={(event) => setOptIn(event.target.checked)}
            aria-invalid={Boolean(fieldErrors.optIn)}
            aria-describedby={fieldErrors.optIn ? 'lead-optin-error' : undefined}
          >
            Quero receber por e-mail novidades de cursos e conteúdo técnico da Syntaxis
          </Checkbox>
          {fieldErrors.optIn && (
            <p id="lead-optin-error" className={css.error}>
              {fieldErrors.optIn}
            </p>
          )}
        </div>

        {submitError && (
          <p role="alert" className={css.error}>
            {submitError}
          </p>
        )}

        <div className={css.submitRow}>
          <SyntaxisButton
            htmlType="submit"
            variant="cta-lime"
            size="lg"
            directional="right"
            loading={isSubmitting}
          >
            {isSubmitting ? 'Enviando…' : 'Ver meu resultado'}
          </SyntaxisButton>
        </div>
        <p className={css.legal}>
          Seus dados são tratados conforme a{' '}
          <a href="/privacidade" target="_blank" rel="noopener" className={css.link}>
            política de privacidade
            <span className="visually-hidden"> (abre em nova aba)</span>
          </a>
          .
        </p>
      </form>
    </BentoCard>
  );
}

/**
 * Motor matemático puro de Renda Fixa & Mercado de Capitais Brasileiro (Convenção ANBIMA / B3 DU 252).
 */

export type RateIndexerMode = 'CDI_PCT' | 'PRE_AA' | 'IPCA_PLUS';
export type TaxConversionDirection = 'TAXABLE_TO_EXEMPT' | 'EXEMPT_TO_TAXABLE';

export interface RegressiveIrBracket {
  ratePct: number;
  label: string;
  rangeDescription: string;
}

/**
 * Converte dias úteis (base 252 DU/ano) em estimativa de dias corridos (base 365 DC/ano)
 * para enquadramento na tabela regressiva de IR de Renda Fixa (Lei 11.033/2004).
 */
export function businessDaysToCalendarDays(businessDays: number): number {
  const safeDu = Math.max(1, Math.round(businessDays));
  return Math.round((safeDu * 365) / 252);
}

/**
 * Retorna a alíquota da tabela regressiva de IR para Renda Fixa no Brasil:
 * - Até 180 dias corridos: 22,5%
 * - De 181 a 360 dias corridos: 20,0%
 * - De 361 a 720 dias corridos: 17,5%
 * - Acima de 720 dias corridos: 15,0%
 */
export function getRegressiveIrBracketByCalendarDays(calendarDays: number): RegressiveIrBracket {
  if (calendarDays <= 180) {
    return { ratePct: 22.5, label: '22,5% IR', rangeDescription: 'Até 180 dias corridos' };
  }
  if (calendarDays <= 360) {
    return { ratePct: 20.0, label: '20,0% IR', rangeDescription: '181 a 360 dias corridos' };
  }
  if (calendarDays <= 720) {
    return { ratePct: 17.5, label: '17,5% IR', rangeDescription: '361 a 720 dias corridos' };
  }
  return { ratePct: 15.0, label: '15,0% IR', rangeDescription: 'Acima de 720 dias corridos' };
}

/**
 * Capitalização composta em base DU 252:
 * Fator = (1 + taxaAnual)^(du / 252)
 */
export function compoundRateDu252(annualRatePct: number, businessDays: number): {
  factor: number;
  periodRatePct: number;
  dailyRatePct: number;
  monthly21DuPct: number;
} {
  const annualDecimal = annualRatePct / 100;
  if (annualDecimal <= -1) {
    return { factor: 0, periodRatePct: -100, dailyRatePct: -100, monthly21DuPct: -100 };
  }
  const safeDu = Math.max(0, businessDays);
  const factor = (1 + annualDecimal) ** (safeDu / 252);
  const dailyFactor = (1 + annualDecimal) ** (1 / 252);
  const monthlyFactor = (1 + annualDecimal) ** (21 / 252);

  return {
    factor,
    periodRatePct: (factor - 1) * 100,
    dailyRatePct: (dailyFactor - 1) * 100,
    monthly21DuPct: (monthlyFactor - 1) * 100,
  };
}

export interface RateEquivalenceInput {
  mode: RateIndexerMode;
  direction: TaxConversionDirection;
  inputRatePct: number;
  businessDays: number;
  principalBrl: number;
  cdiAnnualPct?: number;
  ipcaAnnualPct?: number;
}

export interface RateEquivalenceResult {
  equivalentRatePct: number;
  taxableRatePct: number;
  exemptRatePct: number;
  irBracket: RegressiveIrBracket;
  calendarDays: number;
  effectiveAnnualNetPct: number;
  periodNetReturnPct: number;
  dailyRatePct: number;
  monthly21DuNetPct: number;
  grossMaturityBrl: number;
  irTaxPaidBrl: number;
  netMaturityBrl: number;
  taxAdvantageBps: number;
}

/**
 * Calcula a equivalência fiscal exata entre um título tributado (CDB / LC / Debênture Comum)
 * e um título isento PF (LCI / LCA / CRI / CRA / Debênture Incentivada) considerando a
 * capitalização composta DU 252 sobre o retorno total no vencimento.
 *
 * No modo `% do CDI` linear convencional de mesa, `Isento = Tributado * (1 - IR)` (aprox. linear),
 * enquanto para o ganho efetivo no prazo `DU` aplica-se o desconto exato do IR sobre os juros compostos
 * acumulados no período: `FatorLíquido = 1 + ((1 + i_tributado)^(DU/252) - 1) * (1 - IR)`.
 */
export function calculateBrazilianRateEquivalence({
  mode,
  direction,
  inputRatePct,
  businessDays,
  principalBrl,
  cdiAnnualPct = 13.25,
  ipcaAnnualPct = 4.65,
}: RateEquivalenceInput): RateEquivalenceResult {
  const safeDu = Math.max(1, Math.round(businessDays));
  const safePrincipal = Math.max(0, principalBrl);
  const calendarDays = businessDaysToCalendarDays(safeDu);
  const irBracket = getRegressiveIrBracketByCalendarDays(calendarDays);
  const irDecimal = irBracket.ratePct / 100;
  const netMultiplier = 1 - irDecimal;

  // Converte a taxa informada em taxa nominal anual bruta (% a.a.)
  const toNominalAnnualPct = (rateVal: number): number => {
    if (mode === 'CDI_PCT') {
      return (rateVal / 100) * cdiAnnualPct;
    }
    if (mode === 'IPCA_PLUS') {
      // Fórmula de Fisher: (1 + IPCA) * (1 + spreadReal) - 1
      return ((1 + ipcaAnnualPct / 100) * (1 + rateVal / 100) - 1) * 100;
    }
    return rateVal;
  };

  // Inverte taxa nominal anual (% a.a.) de volta para a unidade do modo selecionado
  const fromNominalAnnualPct = (annualPct: number): number => {
    if (mode === 'CDI_PCT') {
      return cdiAnnualPct > 0 ? (annualPct / cdiAnnualPct) * 100 : 0;
    }
    if (mode === 'IPCA_PLUS') {
      return ((1 + annualPct / 100) / (1 + ipcaAnnualPct / 100) - 1) * 100;
    }
    return annualPct;
  };

  let taxableRatePct: number;
  let exemptRatePct: number;
  let equivalentRatePct: number;

  if (mode === 'CDI_PCT') {
    // Convenção clássica de mesa para % do CDI: Equivalência Gross-Up direta sobre a alíquota
    if (direction === 'TAXABLE_TO_EXEMPT') {
      taxableRatePct = inputRatePct;
      exemptRatePct = inputRatePct * netMultiplier;
      equivalentRatePct = exemptRatePct;
    } else {
      exemptRatePct = inputRatePct;
      taxableRatePct = inputRatePct / netMultiplier;
      equivalentRatePct = taxableRatePct;
    }
  } else {
    // Para Pré-fixado e IPCA+, calcula equivalência exata no prazo DU 252 descontando IR sobre o cupom/juros acumulado
    if (direction === 'TAXABLE_TO_EXEMPT') {
      taxableRatePct = inputRatePct;
      const taxableNominalAa = toNominalAnnualPct(taxableRatePct);
      const grossPeriodFactor = compoundRateDu252(taxableNominalAa, safeDu).factor;
      const netPeriodFactor = 1 + (grossPeriodFactor - 1) * netMultiplier;
      const equivalentAnnualNetPct = (netPeriodFactor ** (252 / safeDu) - 1) * 100;
      exemptRatePct = fromNominalAnnualPct(equivalentAnnualNetPct);
      equivalentRatePct = exemptRatePct;
    } else {
      exemptRatePct = inputRatePct;
      const exemptNominalAa = toNominalAnnualPct(exemptRatePct);
      const targetNetPeriodFactor = compoundRateDu252(exemptNominalAa, safeDu).factor;
      const requiredGrossPeriodFactor = 1 + (targetNetPeriodFactor - 1) / netMultiplier;
      const requiredGrossAnnualPct = (requiredGrossPeriodFactor ** (252 / safeDu) - 1) * 100;
      taxableRatePct = fromNominalAnnualPct(requiredGrossAnnualPct);
      equivalentRatePct = taxableRatePct;
    }
  }

  const taxableNominalAnnualPct = toNominalAnnualPct(taxableRatePct);
  const grossCompound = compoundRateDu252(taxableNominalAnnualPct, safeDu);
  const grossGainBrl = safePrincipal * (grossCompound.factor - 1);
  const irTaxPaidBrl = Math.max(0, grossGainBrl * irDecimal);
  const grossMaturityBrl = safePrincipal + grossGainBrl;
  const netMaturityBrl = grossMaturityBrl - irTaxPaidBrl;

  const netPeriodFactor = safePrincipal > 0 ? netMaturityBrl / safePrincipal : 1 + (grossCompound.factor - 1) * netMultiplier;
  const effectiveAnnualNetPct = (netPeriodFactor ** (252 / safeDu) - 1) * 100;
  const netCompound = compoundRateDu252(effectiveAnnualNetPct, safeDu);
  const taxAdvantageBps = Math.round((taxableNominalAnnualPct - effectiveAnnualNetPct) * 100);

  return {
    equivalentRatePct,
    taxableRatePct,
    exemptRatePct,
    irBracket,
    calendarDays,
    effectiveAnnualNetPct,
    periodNetReturnPct: (netPeriodFactor - 1) * 100,
    dailyRatePct: netCompound.dailyRatePct,
    monthly21DuNetPct: netCompound.monthly21DuPct,
    grossMaturityBrl,
    irTaxPaidBrl,
    netMaturityBrl,
    taxAdvantageBps,
  };
}

export function formatBrlCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPtBrNumber(value: number, decimals = 2): string {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

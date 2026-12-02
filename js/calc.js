// WACC with a CAPM cost of equity. Form inputs are percents; the helpers below work in fractions.

const frac = (x) => (Number(x) || 0) / 100;
export const BETAS = [0.8, 0.95, 1.1, 1.25, 1.4];
export const DEBT_WEIGHTS = [0.1, 0.2, 0.3, 0.4, 0.5];

/** Cost of equity: CAPM (rf + beta x ERP + size premium) or a direct figure. Returns a fraction. */
export function costOfEquity(inp) {
  if (inp.method === 'direct') return frac(inp.direct);
  return frac(inp.rf) + (Number(inp.beta) || 0) * frac(inp.erp) + frac(inp.size);
}

/** WACC = E/V x Re + D/V x Rd x (1 - t). Fractions in, fraction out. No capital gives 0. */
export function wacc(equity, debt, re, rd, tax) {
  const E = Math.max(0, equity);
  const D = Math.max(0, debt);
  const V = E + D;
  if (V <= 0) return 0;
  return (E / V) * re + (D / V) * rd * (1 - tax);
}

/** WACC at each beta (rows) and debt weight (columns), with the CAPM cost of equity. */
export function sensitivity(inp, tax) {
  const rd = frac(inp.rd);
  const grid = BETAS.map((b) => {
    const re = frac(inp.rf) + b * frac(inp.erp) + frac(inp.size);
    return DEBT_WEIGHTS.map((wd) => wacc(1 - wd, wd, re, rd, tax));
  });
  return { betas: BETAS, weights: DEBT_WEIGHTS, grid };
}

/** Full breakdown for the form: weights, costs, WACC and the sensitivity grid. */
export function analyze(inp) {
  const equity = Math.max(0, Number(inp.equity) || 0);
  const debt = Math.max(0, Number(inp.debt) || 0);
  const rd = frac(inp.rd);
  const tax = Math.min(1, Math.max(0, frac(inp.tax)));
  const re = costOfEquity(inp);
  const value = equity + debt;
  return {
    equity,
    debt,
    value,
    we: value > 0 ? equity / value : 0,
    wd: value > 0 ? debt / value : 0,
    re,
    rd,
    rdAfter: rd * (1 - tax),
    tax,
    wacc: wacc(equity, debt, re, rd, tax),
    sensitivity: sensitivity(inp, tax),
  };
}

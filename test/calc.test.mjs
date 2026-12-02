import { test } from 'node:test';
import assert from 'node:assert/strict';
import { wacc, costOfEquity, sensitivity, analyze } from '../js/calc.js';

const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);
const base = { method: 'capm', rf: 3.3, beta: 1.1, erp: 5.5, size: 0, direct: 9.35, equity: 7600, debt: 1900, rd: 6.25, tax: 26.5 };

// Hand check: 600/1000 x 10% + 400/1000 x 5% x (1 - 0.25) = 6% + 1.5% = 7.5%.
test('spec case: E 600, D 400, Re 10%, Rd 5%, tax 25% -> 7.5%', () => {
  near(wacc(600, 400, 0.10, 0.05, 0.25), 0.075);
});

// Hand check: 3.3% + 1.1 x 5.5% = 3.3% + 6.05% = 9.35%.
test('CAPM: rf 3.3%, beta 1.1, ERP 5.5% -> 9.35% cost of equity', () => {
  near(costOfEquity({ ...base, method: 'capm' }), 0.0935);
});

// Hand check: 9.35% + 1.5% size premium = 10.85%.
test('size premium is added on top of CAPM', () => {
  near(costOfEquity({ ...base, size: 1.5 }), 0.1085);
});

// Hand check: weights 7600/9500 = 0.8 and 1900/9500 = 0.2.
// 0.8 x 9.35% = 7.48%. After-tax debt = 6.25% x 0.735 = 4.59375%, times 0.2 = 0.91875%.
// WACC = 7.48% + 0.91875% = 8.39875%.
test('default inputs: E 7600, D 1900, CAPM 9.35%, Rd 6.25%, tax 26.5% -> 8.39875%', () => {
  const r = analyze(base);
  near(r.we, 0.8);
  near(r.wd, 0.2);
  near(r.wacc, 0.0839875);
});

// Hand check: no debt means WACC equals the cost of equity, 9.35%.
test('no debt: WACC equals the cost of equity', () => {
  near(wacc(500, 0, 0.0935, 0.0625, 0.265), 0.0935);
});

// Hand check, corner at beta 0.8 and 10% debt: Re = 3.3% + 0.8 x 5.5% = 7.7%.
// WACC = 0.9 x 7.7% + 0.1 x 6.25% x 0.735 = 6.93% + 0.459375% = 7.389375%.
test('sensitivity corner (beta 0.8, 10% debt) is 7.389375%, and the centre matches the base WACC', () => {
  const s = sensitivity(base, 0.265);
  near(s.grid[0][0], 0.07389375);
  near(s.grid[2][1], analyze(base).wacc, 1e-12);
});

test('edge case: no capital gives zero weights and a finite WACC', () => {
  const r = analyze({ ...base, equity: 0, debt: 0 });
  assert.equal(r.wacc, 0);
  assert.equal(r.we, 0);
  assert.ok(Number.isFinite(r.re));
});

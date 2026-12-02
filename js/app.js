// UI wiring for WACC Calculator.
import { $, money, pct, num, kpis, table, readForm, onInput, ready } from './ui.js';
import { donutChart } from './chart.js';
import { analyze } from './calc.js';

function render() {
  const r = analyze(readForm($('#inputs')));
  const none = r.value <= 0;

  kpis($('#kpis'), [
    { label: 'WACC', value: none ? 'n/a' : pct(r.wacc, 2), tone: 'main' },
    { label: 'Cost of equity', value: pct(r.re, 2) },
    { label: 'After-tax cost of debt', value: pct(r.rdAfter, 2) },
    { label: 'Debt share of capital', value: pct(r.wd, 1) },
  ]);

  $('#verdict').textContent = none
    ? 'Enter an equity or debt value to get a WACC.'
    : `At a ${pct(r.wd, 0)} debt mix, capital costs ${pct(r.wacc, 2)} a year. Use this as the discount rate in a DCF.`;

  table($('#table'), ['Component', 'Value ($M)', 'Weight', 'Cost', 'After tax', 'Contribution'], [
    ['Equity', money(r.equity, 0), pct(r.we, 1), pct(r.re, 2), '-', pct(r.we * r.re, 2)],
    ['Debt', money(r.debt, 0), pct(r.wd, 1), pct(r.rd, 2), pct(r.rdAfter, 2), pct(r.wd * r.rdAfter, 2)],
    ['WACC', money(r.value, 0), pct(r.we + r.wd, 1), '', '', pct(r.wacc, 2)],
  ], { num: [1, 2, 3, 4, 5], highlight: [2] });

  if (!none) {
    donutChart($('#chart'), { labels: ['Equity', 'Debt'], data: [r.equity, r.debt], y: (v) => money(v, 0) });
  }

  const s = r.sensitivity;
  table($('#sens'), ['Beta', ...s.weights.map((w) => `${pct(w, 0)} debt`)],
    s.betas.map((b, i) => [num(b, 2), ...s.grid[i].map((x) => pct(x, 2))]),
    { num: [1, 2, 3, 4, 5], highlight: [s.betas.indexOf(1.1)] });
}

onInput($('#inputs'), render);
render();
ready();

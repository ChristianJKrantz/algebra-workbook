/* Algebra Workbook practice generators, chapter 5 (systems of equations and inequalities). */
(function (root) {
'use strict';
const AQ = root.AQ = root.AQ || {};
const { rnd, pick, nz, shuffle, gcd, Fr, fval, fq, term, poly, lin, sgn } = AQ;
const G = AQ.gens = AQ.gens || {};
const one = (label, check, answer, ph, extra) => [Object.assign({ key: 'a', label, check, answer, ph }, extra || {})];
const pt = (x, y) => '(' + x + ', ' + y + ')';
const money2 = v => '$' + v.toFixed(2);

/* "ax + by = c" with tidy coefficients */
const std = (a, b, c, op = '=') => (term(a, 1, 'x', true) + term(b, 1, 'y', a === 0)) + ' ' + op + ' ' + c;
/* a system shown with a brace, one equation per row */
const sysBox = rows => '<br><div class="cases"><span class="bigbrace">{</span><span class="rows">' + rows.map(r => '<div>' + AQ.H('~' + r + '~') + '</div>').join('') + '</span></div>';
const ptsStr = list => list.length ? list.map(p => pt(p[0], p[1])).join(', ') : 'none';
const sortPts = list => list.slice().sort((p, q) => p[0] - q[0] || p[1] - q[1]);

/* ============ 5.1 Linear systems ============ */
function eliminationSteps(a1, b1, c1, a2, b2, c2, x0, y0) {
  // eliminate y: multiply so the y-coefficients are opposites
  const L = Math.abs(b1 * b2) / gcd(b1, b2), k1 = L / Math.abs(b1), k2 = -Math.sign(b1) * Math.sign(b2) * L / Math.abs(b2);
  const A = a1 * k1 + a2 * k2, Cc = c1 * k1 + c2 * k2;
  const mult = (k, a, b, c) => k === 1 ? std(a, b, c) : std(a * k, b * k, c * k);
  const how = k1 === 1 && k2 === 1 ? 'The ~y~-coefficients are already opposites.'
    : k1 === 1 ? `Make the ~y~-coefficients opposites: multiply the second equation by ~${k2}~.`
    : k2 === 1 ? `Make the ~y~-coefficients opposites: multiply the first equation by ~${k1}~.`
    : `Make the ~y~-coefficients opposites: multiply the first equation by ~${k1}~ and the second by ~${k2}~.`;
  return [
    how,
    `~${mult(k1, a1, b1, c1)}~ and ~${mult(k2, a2, b2, c2)}~`,
    `Add the equations. The ~y~ terms cancel: ~${A}x = ${Cc}~, so ~x = ${x0}~`,
    `Substitute ~x = ${x0}~ into the first equation: ~${a1}(${x0}) ${b1 < 0 ? '-' : '+'} ${Math.abs(b1) === 1 ? '' : Math.abs(b1)}y = ${c1}~, so ~y = ${y0}~`,
    `Check ~${pt(x0, y0)}~ in the second equation: ~${a2}(${x0}) + ${b2}(${y0}) = ${c2}~ ✓`
  ];
}
G['sys-solve'] = function () {
  for (;;) {
    const x0 = rnd(-6, 6), y0 = rnd(-6, 6);
    if (Math.random() < 0.4) {               // substitution: one equation is solved for y already
      const m = nz(-4, 4), n = y0 - m * x0, a = nz(-6, 6), b = nz(-5, 5), c = a * x0 + b * y0;
      if (a + b * -m === 0 || Math.abs(n) > 15 || Math.abs(c) > 40) continue;   // need a single solution
      const lineY = 'y = ' + lin(m, n);
      const rows = shuffle([lineY, std(a, b, c)]);
      return {
        prompt: 'Solve the system.' + sysBox(rows),
        fields: one('Solution (x, y)', AQ.ptCheck(x0, y0), '~' + pt(x0, y0) + '~', 'like (2, -3)'),
        hints: ['One equation is already solved for y. That makes substitution the quickest method.', 'Replace y in the other equation with that whole expression, in parentheses, and solve for x.', 'Put your x-value back into the equation that is solved for y.'],
        solution: [`Substitute ~${lin(m, n)}~ for ~y~ in ~${std(a, b, c)}~: ~${a === 1 ? '' : a === -1 ? '-' : a}x + ${b}(${lin(m, n)}) = ${c}~`,
          `Distribute and combine: ~${a + b * m}x ${sgn(b * n)} = ${c}~, so ~x = ${x0}~`, `~y = ${m}(${x0}) ${sgn(n)} = ${y0}~`, `Solution: ~${pt(x0, y0)}~`]
      };
    }
    const a1 = nz(-7, 7), b1 = nz(-7, 7), a2 = nz(-7, 7), b2 = nz(-7, 7);
    if (a1 * b2 - a2 * b1 === 0 || Math.abs(a1) === Math.abs(a2) && Math.abs(b1) === Math.abs(b2)) continue;
    if ([a1, b1, a2, b2].filter(v => Math.abs(v) === 1).length > 1) continue;
    const c1 = a1 * x0 + b1 * y0, c2 = a2 * x0 + b2 * y0;
    if (Math.abs(c1) > 60 || Math.abs(c2) > 60) continue;
    return {
      prompt: 'Solve the system.' + sysBox([std(a1, b1, c1), std(a2, b2, c2)]),
      fields: one('Solution (x, y)', AQ.ptCheck(x0, y0), '~' + pt(x0, y0) + '~', 'like (2, -3)'),
      hints: ['Both equations are in standard form, so elimination works well.', 'Multiply one or both equations so that one variable has opposite coefficients, then add the equations.', 'Solve for the remaining variable, then substitute it back into either original equation.'],
      solution: eliminationSteps(a1, b1, c1, a2, b2, c2, x0, y0)
    };
  }
};

G['sys-type'] = function () {
  for (;;) {
    const kind = pick(['one', 'none', 'dep', 'none', 'dep']);
    const a1 = pick([1, 1, 1, 2, 3, -1]), b1 = nz(-9, 9), c1 = rnd(-12, 12), k = pick([-4, -3, -2, 2, 3, 4]);
    let a2, b2, c2, x0, y0;
    if (kind === 'one') {
      x0 = rnd(-5, 5); y0 = rnd(-5, 5); a2 = nz(-5, 5); b2 = nz(-6, 6);
      if (a1 * b2 - a2 * b1 === 0) continue;
      const C1 = a1 * x0 + b1 * y0; c2 = a2 * x0 + b2 * y0;
      if (Math.abs(C1) > 50 || Math.abs(c2) > 50) continue;
      return build(kind, a1, b1, C1, a2, b2, c2, { x: x0, y: y0 });
    }
    a2 = k * a1; b2 = k * b1;
    c2 = kind === 'dep' ? k * c1 : k * c1 + nz(-6, 6);
    if (Math.abs(c2) > 60 || gcd(gcd(a1, b1), c1) !== 1) continue;
    return build(kind, a1, b1, c1, a2, b2, c2, {});
  }
  function build(kind, a1, b1, c1, a2, b2, c2, d) {
    const label = { one: 'exactly one solution', none: 'no solution', dep: 'infinitely many solutions' };
    let ans, sol;
    if (kind === 'one') { ans = pt(d.x, d.y); sol = [`Eliminating a variable leaves one value for it`, `The lines cross once, at ~${ans}~`]; }
    else if (kind === 'none') { ans = 'none'; sol = [`Multiply the first equation by ~${a2 / a1}~: ~${std(a2, b2, a2 / a1 * c1)}~`, `Subtract from the second equation: both variables cancel and you get ~0 = ${c2 - a2 / a1 * c1}~, which is false`, 'The lines are parallel, so the system is inconsistent: no solution, ∅']; }
    else {
      d.xOfY = y => (c1 - b1 * y) / a1; d.yOfX = x => (c1 - a1 * x) / b1;
      const top = lin(-b1, c1, 'y');
      ans = a1 === 1 ? '(' + top + ', y)' : a1 === -1 ? '(' + lin(b1, -c1, 'y') + ', y)' : '({' + top + '|' + a1 + '}, y)';
      sol = [`The second equation is ~${a2 / a1}~ times the first, so they describe the same line`, 'Eliminating gives ~0 = 0~, a true statement: the system is dependent', `Solve the first equation for ~x~: ~x = ${a1 === 1 ? top : a1 === -1 ? lin(b1, -c1, 'y') : '{' + top + '|' + a1 + '}'}~`, `Solution set: ~${ans}~`];
    }
    return {
      prompt: 'Decide how many solutions the system has, then write its solution set. Write <b>none</b> if there is no solution. If there are infinitely many, write them as an ordered pair in terms of ~y~, like ~(3y + 2, y)~.' + sysBox([std(a1, b1, c1), std(a2, b2, c2)]),
      fields: [
        { key: 'k', label: 'The system has…', kind: 'choice', options: [{ k: 'one', l: 'exactly one solution' }, { k: 'none', l: 'no solution' }, { k: 'dep', l: 'infinitely many solutions' }], check: AQ.choiceCheck(kind, 'Eliminate a variable and look at what is left: a value, a false statement, or a true statement like 0 = 0.'), answer: label[kind] },
        { key: 'a', label: 'Solution set', check: AQ.sysCheck(kind, d), answer: '~' + ans + '~', ph: 'a point, none, or (3y + 2, y)' }
      ],
      hints: ['Compare the two equations. Is one of them a multiple of the other on the left side?', 'Eliminate a variable. If everything cancels, a false statement like 0 = 5 means no solution and a true one like 0 = 0 means the same line.', 'For the same line, solve one equation for x in terms of y and write (that expression, y).'],
      solution: sol
    };
  }
};

/* ============ 5.1 Applications ============ */
G['sys-mixture'] = function () {
  for (;;) {
    if (Math.random() < 0.5) {               // solutions with different strengths
      const p1 = pick([5, 10, 15, 20, 25]), p2 = p1 + pick([15, 20, 25, 30, 35, 40, 45]), q = p1 + 5 * rnd(1, (p2 - p1) / 5 - 1), T = 10 * rnd(3, 12);
      const x = T * (p2 - q) / (p2 - p1), y = T - x;
      if (!Number.isInteger(x) || x <= 0 || y <= 0) continue;
      const what = pick(['acid', 'alcohol', 'salt', 'antifreeze']), unit = pick(['liters', 'ounces', 'gallons']);
      return {
        prompt: `A chemist has a ~${p1}%~ ${what} solution and a ~${p2}%~ ${what} solution. How many ${unit} of each should be mixed to make ~${T}~ ${unit} of a ~${q}%~ ${what} solution?`,
        fields: [{ key: 'x', label: `${unit} of the ${p1}% solution`, check: AQ.numCheck(x), answer: '~' + x + '~', ph: 'a number' }, { key: 'y', label: `${unit} of the ${p2}% solution`, check: AQ.numCheck(y), answer: '~' + y + '~', ph: 'a number' }],
        hints: ['Let x be the amount of the weaker solution and y the amount of the stronger one.', `One equation adds the amounts: x + y = the total. The other adds the pure ${what}: (rate as a decimal) × (amount) for each part.`, 'Solve the first equation for one variable and substitute it into the second.'],
        solution: [`Amounts: ~x + y = ${T}~`, `Pure ${what}: ~${p1 / 100}x + ${p2 / 100}y = ${q / 100}(${T}) = ${+(q * T / 100).toFixed(2)}~`, `Substitute ~y = ${T} - x~ and solve: ~x = ${x}~`, `~y = ${T} - ${x} = ${y}~`]
      };
    }
    // two items with different prices per pound mixed into a blend
    const cents = [100, 125, 150, 175, 200, 225, 250, 275, 300, 350, 400, 450, 500, 600];
    const i = rnd(0, cents.length - 4), j = rnd(i + 2, cents.length - 1), a = cents[i], b = cents[j];
    const m = a + 25 * rnd(1, (b - a) / 25 - 1), W = 10 * rnd(2, 10);
    const x = W * (b - m) / (b - a), y = W - x;
    if (!Number.isInteger(x) || x <= 0 || y <= 0) continue;
    const ctx = pick([['coffee beans', 'house blend'], ['tea', 'tea blend'], ['candy', 'party mix'], ['nuts', 'snack mix'], ['bird seed', 'feeder mix']]);
    return {
      prompt: `A shop mixes ${ctx[0]} worth ~${money2(a / 100)}~ per pound with ${ctx[0]} worth ~${money2(b / 100)}~ per pound. How many pounds of each are needed for ~${W}~ pounds of a ${ctx[1]} worth ~${money2(m / 100)}~ per pound?`,
      fields: [{ key: 'x', label: `Pounds at ${money2(a / 100)}`, check: AQ.numCheck(x), answer: '~' + x + '~', ph: 'a number' }, { key: 'y', label: `Pounds at ${money2(b / 100)}`, check: AQ.numCheck(y), answer: '~' + y + '~', ph: 'a number' }],
      hints: ['Let x be the pounds of the cheaper kind and y the pounds of the pricier kind.', 'One equation adds the pounds. The other adds the values: price per pound × pounds for each kind equals the value of the whole blend.', 'Substitute one variable from the pounds equation into the value equation.'],
      solution: [`Pounds: ~x + y = ${W}~`, `Value: ~${a / 100}x + ${b / 100}y = ${m / 100}(${W}) = ${+(m * W / 100).toFixed(2)}~`, `Substitute ~y = ${W} - x~ and solve: ~x = ${x}~`, `~y = ${W} - ${x} = ${y}~`]
    };
  }
};

const plural = w => w.replace(/^pound of/, 'pounds of').replace(/^pack of/, 'packs of').replace(/^bag of/, 'bags of').replace(/(ticket|notebook|pen|muffin|bagel|paperback|magazine|taco)$/, '$1s').replace(/^(coffee|juice|soda)$/, '$1s');
const many = (n, w) => (n === 1 ? w : plural(w));
const ITEMS = [['notebook', 'pen'], ['coffee', 'muffin'], ['adult ticket', 'child ticket'], ['pound of almonds', 'pound of raisins'], ['bagel', 'juice'], ['paperback', 'magazine'], ['taco', 'soda'], ['pack of seeds', 'bag of soil']];
G['sys-cost'] = function () {
  for (;;) {
    if (Math.random() < 0.3) {               // rental: a daily fee plus a charge per mile
      const day = rnd(18, 55), mile = 5 * rnd(2, 8) / 100, d1 = rnd(2, 7), d2 = rnd(2, 7), m1 = 50 * rnd(2, 12), m2 = 50 * rnd(2, 12);
      if (d1 * m2 - d2 * m1 === 0 || d1 === d2) continue;
      const t1 = +(day * d1 + mile * m1).toFixed(2), t2 = +(day * d2 + mile * m2).toFixed(2);
      return {
        prompt: `A rental company charges a daily fee plus a charge per mile. One rental for ~${d1}~ days and ~${m1}~ miles cost ~${money2(t1)}~. Another for ~${d2}~ days and ~${m2}~ miles cost ~${money2(t2)}~. Find the daily fee and the charge per mile.`,
        fields: [{ key: 'x', label: 'Daily fee ($)', check: AQ.numCheck(day, { tol: 0.001 }), answer: '~' + money2(day) + '~', ph: 'dollars' }, { key: 'y', label: 'Charge per mile ($)', check: AQ.numCheck(mile, { tol: 0.0001 }), answer: '~' + money2(mile) + '~', ph: 'dollars, like 0.15' }],
        hints: ['Let x be the daily fee and y the charge per mile.', 'Each rental gives one equation: (days)x + (miles)y = total cost.', 'Eliminate one variable by multiplying the equations so its coefficients are opposites.'],
        solution: [`~${d1}x + ${m1}y = ${t1}~ and ~${d2}x + ${m2}y = ${t2}~`, `Eliminate ~y~ and solve: ~x = ${day}~`, `Substitute back: ~y = ${mile}~`, `The daily fee is ~${money2(day)}~ and each mile costs ~${money2(mile)}~`]
      };
    }
    const [n1, n2] = pick(ITEMS), p1 = 25 * rnd(3, 40) / 100, p2 = 25 * rnd(3, 40) / 100;
    const a1 = rnd(1, 8), b1 = rnd(1, 8), a2 = rnd(1, 8), b2 = rnd(1, 8);
    if (a1 * b2 - a2 * b1 === 0 || p1 === p2) continue;
    const t1 = +(a1 * p1 + b1 * p2).toFixed(2), t2 = +(a2 * p1 + b2 * p2).toFixed(2);
    return {
      prompt: `~${a1}~ ${many(a1, n1)} and ~${b1}~ ${many(b1, n2)} cost ~${money2(t1)}~. ~${a2}~ ${many(a2, n1)} and ~${b2}~ ${many(b2, n2)} cost ~${money2(t2)}~. Find the price of one ${n1} and one ${n2}.`,
      fields: [{ key: 'x', label: `One ${n1} ($)`, check: AQ.numCheck(p1, { tol: 0.001 }), answer: '~' + money2(p1) + '~', ph: 'dollars' }, { key: 'y', label: `One ${n2} ($)`, check: AQ.numCheck(p2, { tol: 0.001 }), answer: '~' + money2(p2) + '~', ph: 'dollars' }],
      hints: [`Let x be the price of one ${n1} and y the price of one ${n2}.`, 'Each purchase gives an equation: (how many) × (price) + (how many) × (price) = total.', 'Use elimination: multiply so one variable’s coefficients are opposites, then add.'],
      solution: [`~${a1}x + ${b1}y = ${t1}~ and ~${a2}x + ${b2}y = ${t2}~`, `Eliminate a variable and solve: ~x = ${p1}~`, `Substitute back: ~y = ${p2}~`, `One ${n1} costs ~${money2(p1)}~ and one ${n2} costs ~${money2(p2)}~`]
    };
  }
};

G['sys-setup'] = function () {
  for (;;) {
    const [n1, n2] = pick(ITEMS.filter(i => !/pound/.test(i[0]))), p1 = 25 * rnd(3, 40) / 100, p2 = 25 * rnd(3, 40) / 100;
    const a1 = rnd(2, 9), b1 = rnd(2, 9), a2 = rnd(2, 9), b2 = rnd(2, 9);
    if (a1 * b2 - a2 * b1 === 0) continue;
    const t1 = (a1 * p1 + b1 * p2).toFixed(2), t2 = (a2 * p1 + b2 * p2).toFixed(2);
    const who = shuffle(['Ana', 'Ben', 'Carla', 'Dev', 'Eli', 'Fran', 'Gus', 'Hana']);
    const eq1 = (X, Y) => a1 * X + b1 * Y - +t1, eq2 = (X, Y) => a2 * X + b2 * Y - +t2;
    return {
      prompt: `Set up the system (you don’t need to solve it). Let ~x~ be the price of one ${n1} and ~y~ the price of one ${n2}.<br>${who[0]} buys ~${a1}~ ${many(a1, n1)} and ~${b1}~ ${many(b1, n2)} for ~${money2(+t1)}~. ${who[1]} buys ~${a2}~ ${many(a2, n1)} and ~${b2}~ ${many(b2, n2)} for ~${money2(+t2)}~.`,
      fields: [
        { key: 'a', label: `${who[0]}’s purchase`, check: AQ.eqCheck(v => eq1(v.x, v.y), { wrong: 'Not quite. Multiply each count by its price variable and set the sum equal to the total.' }), answer: '~' + a1 + 'x + ' + b1 + 'y = ' + t1 + '~', ph: 'an equation in x and y' },
        { key: 'b', label: `${who[1]}’s purchase`, check: AQ.eqCheck(v => eq2(v.x, v.y), { wrong: 'Not quite. Multiply each count by its price variable and set the sum equal to the total.' }), answer: '~' + a2 + 'x + ' + b2 + 'y = ' + t2 + '~', ph: 'an equation in x and y' }
      ],
      hints: [`Cost of the ${plural(n1)} in one purchase = (number bought) × x.`, `Add the cost of the ${plural(n2)}, (number bought) × y, and set the sum equal to that purchase’s total.`, 'Write one equation per purchase. Leave the money as a decimal without the $ sign.'],
      solution: [`${who[0]}: ~${a1}x + ${b1}y = ${t1}~`, `${who[1]}: ~${a2}x + ${b2}y = ${t2}~`]
    };
  }
};

/* ============ 5.5 Nonlinear systems ============ */
G['nl-line-parab'] = function () {
  for (;;) {
    const a = pick([1, 1, 1, -1, 2]), b = rnd(-8, 8), c = rnd(-10, 12), f = x => a * x * x + b * x + c;
    const kind = pick(['two', 'two', 'two', 'one', 'none']);
    const x1 = rnd(-5, 5), x2 = kind === 'one' ? x1 : rnd(-5, 5);
    if (kind !== 'one' && x1 === x2) continue;
    let m = a * (x1 + x2) + b, n = f(x1) - m * x1;
    if (kind === 'none') n += a > 0 ? -rnd(2, 6) : rnd(2, 6);
    if (m === 0 || Math.abs(m) > 9 || Math.abs(n) > 30) continue;
    const pts = kind === 'none' ? [] : sortPts(kind === 'one' ? [[x1, f(x1)]] : [[x1, f(x1)], [x2, f(x2)]]);
    if (pts.some(p => Math.abs(p[1]) > 60)) continue;
    const showLine = Math.random() < 0.5 && Math.abs(m) === 1 ? (m === 1 ? std(-1, 1, n) : std(1, 1, n)) : 'y = ' + lin(m, n);
    const showPar = a === 1 && c !== 0 && Math.random() < 0.3 ? 'x^2' + (b ? ' ' + (b < 0 ? '- ' : '+ ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'x' : '') + ' = y ' + sgn(-c) : 'y = ' + poly([a, b, c]);
    const q = [a, b - m, c - n];
    return {
      prompt: 'Find all real solutions of the nonlinear system. Write each as an ordered pair, or <b>none</b>.' + sysBox(shuffle([showPar, showLine])),
      fields: one('Solutions', AQ.ptSetCheck(pts), '~' + ptsStr(pts) + '~', 'like (1, 4), (-2, 7)'),
      hints: ['Solve the line for y (if it isn’t already) and substitute that expression into the parabola’s equation.', 'You get a quadratic equation in x. Move everything to one side and factor or use the quadratic formula.', 'Each x-value gives a point. Find its y-value from the LINE, which is easier, and check it in the other equation.'],
      solution: [`Substitute the line into the parabola: ~${poly(q)} = 0~`, kind === 'none' ? `Discriminant: ~${q[1] * q[1] - 4 * q[0] * q[2]}~ < 0, so the line misses the parabola` : `Solve: ~x = ${[...new Set(pts.map(p => p[0]))].join('~ or ~x = ')}~`, kind === 'none' ? 'No real solution' : `Use the line for y: ~${ptsStr(pts)}~`]
    };
  }
};

const CIRCLE_PTS = R => { const out = []; for (let x = -Math.floor(Math.sqrt(R)); x * x <= R; x++) { const y2 = R - x * x, y = Math.round(Math.sqrt(y2)); if (y * y === y2) { out.push([x, y]); if (y) out.push([x, -y]); } } return out; };
G['nl-circle'] = function () {
  for (;;) {
    if (Math.random() < 0.5) {               // circle and line: substitution
      const R = pick([5, 10, 13, 17, 20, 25, 26, 29, 34, 50, 65]), L = CIRCLE_PTS(R), [P, Q] = shuffle(L).slice(0, 2);
      let A = Q[1] - P[1], B = -(Q[0] - P[0]); const g = gcd(A, B) || 1; A /= g; B /= g;
      if (A < 0 || (A === 0 && B < 0)) { A = -A; B = -B; }
      const Cc = A * P[0] + B * P[1];
      if (A === 0 || B === 0 || Math.abs(A) > 4 || Math.abs(B) > 4) continue;
      const pts = sortPts([P, Q]);
      return {
        prompt: 'Find all real solutions of the system. Write each as an ordered pair, or <b>none</b>.' + sysBox(shuffle([`x^2 + y^2 = ${R}`, std(A, B, Cc)])),
        fields: one('Solutions', AQ.ptSetCheck(pts), '~' + ptsStr(pts) + '~', 'like (1, 4), (-2, 7)'),
        hints: ['Solve the linear equation for the variable that is easier to isolate.', 'Substitute that expression into the circle equation and square it carefully (FOIL).', 'Solve the quadratic, then use the LINEAR equation to find each partner value.'],
        solution: [`Solve the line for one variable and substitute into ~x^2 + y^2 = ${R}~`, `The quadratic gives two values, one for each point`, `Solutions: ~${ptsStr(pts)}~`]
      };
    }
    // two quadratics in x² and y²: eliminate to get x² and y², then take ± roots
    const p = rnd(1, 6), q = rnd(0, 6), a = pick([1, 2, 3, -1]), b = pick([-1, -2, 1, 2, 3]);
    if (a === b || (a === 1 && b === 1)) continue;
    const r1 = p * p + q * q, r2 = a * p * p + b * q * q;
    const pts = sortPts(q === 0 ? [[p, 0], [-p, 0]] : [[p, q], [p, -q], [-p, q], [-p, -q]]);
    const e2 = (a === 1 ? '' : a === -1 ? '-' : a) + 'x^2 ' + (b < 0 ? '- ' : '+ ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'y^2 = ' + r2;
    return {
      prompt: 'Find all real solutions of the system. Write each as an ordered pair, separated by commas.' + sysBox([`x^2 + y^2 = ${r1}`, e2]),
      fields: one('Solutions', AQ.ptSetCheck(pts), '~' + ptsStr(pts) + '~', 'list every point'),
      hints: ['Both equations have only x² and y² terms. Treat them like two unknowns and use elimination.', 'Multiply the first equation so that the y² terms (or the x² terms) cancel when you add.', 'Once you know x², x is ±√ of it. Do the same for y, and pair every x with every y.'],
      solution: [`Eliminate ~y^2~: ~x^2 = ${p * p}~, so ~x = ±${p}~`, `Substitute into ~x^2 + y^2 = ${r1}~: ~y^2 = ${q * q}~, so ~y = ${q ? '±' + q : 0}~`, `Every combination works: ~${ptsStr(pts)}~`]
    };
  }
};

G['nl-xy'] = function () {
  for (;;) {
    const x1 = nz(-6, 6), y1 = nz(-6, 6), k = x1 * y1;
    if (x1 === y1 || Math.abs(k) < 2) continue;
    const plus = Math.random() < 0.5, pts = sortPts(plus ? [[x1, y1], [y1, x1]] : [[x1, y1], [-y1, -x1]]);
    if (pts[0][0] === pts[1][0] && pts[0][1] === pts[1][1]) continue;
    const line = plus ? std(1, 1, x1 + y1) : std(1, -1, x1 - y1);
    return {
      prompt: 'Find all real solutions of the system. Write each as an ordered pair.' + sysBox(shuffle([`xy = ${k}`, line])),
      fields: one('Solutions', AQ.ptSetCheck(pts), '~' + ptsStr(pts) + '~', 'like (2, 3), (3, 2)'),
      hints: ['Solve the linear equation for x or y.', 'Substitute into xy = k. Multiply it out to get a quadratic, and set it equal to 0.', 'Factor, then find each partner value from the linear equation.'],
      solution: [plus ? `~y = ${x1 + y1} - x~, so ~x(${x1 + y1} - x) = ${k}~` : `~y = x ${sgn(-(x1 - y1))}~, so ~x(x ${sgn(-(x1 - y1))}) = ${k}~`, plus ? `~x^2 ${sgn(-(x1 + y1))}x ${sgn(k)} = 0~` : `~x^2 ${sgn(-(x1 - y1))}x ${sgn(-k)} = 0~`, `Factor and solve, then find each ~y~: ~${ptsStr(pts)}~`]
    };
  }
};

/* ============ 5.6 Systems of inequalities ============ */
const OPS = ['<', '<=', '>', '>='];
const flip = op => ({ '<': '>', '<=': '>=', '>': '<', '>=': '<=' }[op]);
const strict = op => op.length === 1;
const holds = (v, op, c) => op === '<' ? v < c - 1e-9 : op === '<=' ? v <= c + 1e-9 : op === '>' ? v > c + 1e-9 : v >= c - 1e-9;
/* an inequality a*x + b*y op c, with how it is shown */
function makeIneq(style) {
  for (;;) {
    const op = pick(OPS);
    if (style === 'vert') { const c = rnd(-5, 5); return { a: 1, b: 0, c, op, text: `x ${op} ${c}` }; }
    if (style === 'horiz') { const c = rnd(-5, 5); return { a: 0, b: 1, c, op, text: `y ${op} ${c}` }; }
    if (style === 'slope') { const m = nz(-3, 3), n = rnd(-5, 5); return { a: -m, b: 1, c: n, op, text: `y ${op} ${lin(m, n)}` }; }
    const a = nz(-4, 4), b = nz(-4, 4), c = rnd(-8, 8);
    if (gcd(gcd(a, b), c) !== 1) continue;
    return { a, b, c, op, text: std(a, b, c, op) };
  }
}
const sat = (q, x, y) => holds(q.a * x + q.b * y, q.op, q.c);
const pretty = t => t.replace(/<=/g, '≤').replace(/>=/g, '≥').replace(/-/g, '−');
/* half-plane in "a*x + b*y <= c" form for the grapher */
const hp = q => (q.op[0] === '<' ? [q.a, q.b, q.c] : [-q.a, -q.b, -q.c]);
function ineqPlot(list, label) {
  return AQ.plot({ xmin: -8, xmax: 8, ymin: -8, ymax: 8, step: 1, lab: 2, shade: [{ hp: list.map(hp), cls: 'sh-a' }],
    lines: list.map(q => ({ a: q.a, b: q.b, c: q.c, dash: strict(q.op), cls: 'c-a' })), label });
}
function sideOf(q) {      // which side gets shaded, in words
  if (q.b === 0) return (q.a > 0) === (q.op[0] === '>') ? 'r' : 'l';
  const op = q.b > 0 ? q.op : flip(q.op);
  return op[0] === '>' ? 'u' : 'd';
}

G['ineq-boundary'] = function () {
  const q1 = makeIneq(pick(['slope', 'slope', 'std'])), q2 = makeIneq(pick(['std', 'vert', 'horiz', 'slope']));
  const fields = [];
  const sideOpts = q => q.b === 0 ? [{ k: 'r', l: 'to the right' }, { k: 'l', l: 'to the left' }] : [{ k: 'u', l: 'above the line' }, { k: 'd', l: 'below the line' }];
  [q1, q2].forEach((q, i) => {
    fields.push({ key: 'l' + i, label: `Boundary of inequality ${i + 1}`, kind: 'choice', options: [{ k: 's', l: 'solid line' }, { k: 'd', l: 'dashed line' }], check: AQ.choiceCheck(strict(q.op) ? 'd' : 's', '< and > leave the line out (dashed). ≤ and ≥ include it (solid).'), answer: strict(q.op) ? 'dashed line' : 'solid line' });
    fields.push({ key: 's' + i, label: `Shade for inequality ${i + 1}`, kind: 'choice', options: sideOpts(q), check: AQ.choiceCheck(sideOf(q), 'Test a point that is not on the line, like (0, 0). If it makes the inequality true, shade its side.'), answer: sideOpts(q).find(o => o.k === sideOf(q)).l });
  });
  const o = sat(q1, 0, 0) && sat(q2, 0, 0);
  fields.push({ key: 'o', label: 'Is (0, 0) in the solution region?', kind: 'choice', options: [{ k: 'y', l: 'yes' }, { k: 'n', l: 'no' }], check: AQ.choiceCheck(o ? 'y' : 'n', 'Substitute x = 0 and y = 0 into BOTH inequalities. It must make both true.'), answer: o ? 'yes' : 'no' });
  const why = q => { if (q.b === 0 || q.a === 0) return `~${q.text}~: ${strict(q.op) ? 'dashed' : 'solid'}; shade ${({ r: 'right', l: 'left', u: 'above', d: 'below' })[sideOf(q)]}`; const m = Fr(-q.a, q.b), n = Fr(q.c, q.b), op = q.b > 0 ? q.op : flip(q.op); return `~${q.text}~ → ~y ${op} ${fq(m) === '1' ? '' : fq(m) === '-1' ? '-' : fq(m)}x ${n.n < 0 ? '-' : '+'} ${fq(Fr(Math.abs(n.n), n.d))}~${q.b < 0 ? ' (dividing by a negative flips the sign)' : ''}: ${strict(q.op) ? 'dashed' : 'solid'}; shade ${sideOf(q) === 'u' ? 'above' : 'below'}`; };
  return {
    prompt: 'For each inequality in the system, decide what its boundary line looks like and which side to shade.' + sysBox([q1.text, q2.text]),
    fields,
    hints: ['A strict symbol (< or >) gives a dashed boundary; ≤ or ≥ gives a solid one.', 'Solve for y if you can. "y >" shades above the line, "y <" below. If you divide by a negative number, flip the symbol first.', 'Or test (0, 0) in each inequality (as long as the line doesn’t pass through it). True means shade the side that contains it.'],
    solution: [why(q1), why(q2), `~(0, 0)~ ${o ? 'makes both true, so it is in the region' : 'fails at least one inequality, so it is not in the region'}`]
  };
};

G['ineq-points'] = function () {
  for (;;) {
    const qs = [makeIneq(pick(['slope', 'std'])), makeIneq(pick(['std', 'slope', 'vert', 'horiz']))];
    if (Math.random() < 0.3) qs.push(makeIneq(pick(['vert', 'horiz'])));
    const cand = shuffle([[0, 0], [rnd(-5, 5), rnd(-5, 5)], [rnd(-5, 5), rnd(-5, 5)], [rnd(-5, 5), rnd(-5, 5)], [rnd(-5, 5), rnd(-5, 5)], [rnd(-5, 5), rnd(-5, 5)]]);
    // try to include a point that sits exactly on a boundary line, which tests solid vs dashed
    const q = qs[0];
    if (q.b !== 0) { const x = rnd(-4, 4), y = (q.c - q.a * x) / q.b; if (Number.isInteger(y) && Math.abs(y) <= 8) cand[0] = [x, y]; }
    const pts = [...new Map(cand.map(p => [p.join(), p])).values()].slice(0, 5);
    if (pts.length < 4) continue;
    const good = pts.filter(p => qs.every(qq => sat(qq, p[0], p[1])));
    if (!good.length || good.length === pts.length) continue;
    const key = p => 'p' + p.join('_').replace(/-/g, 'm');
    return {
      prompt: 'Which points are solutions of the system? Select every one that works.' + sysBox(qs.map(qq => qq.text)),
      fields: [{ key: 'm', label: 'Solutions', kind: 'multi', options: pts.map(p => ({ k: key(p), l: '(' + p.join(', ').replace(/-/g, '−') + ')' })), check: AQ.multiCheck(good.map(key), 'Substitute each point into EVERY inequality. It has to make all of them true.'), answer: good.map(p => pt(p[0], p[1])).join(', ') }],
      hints: ['A point is a solution only if it makes every inequality in the system true.', 'Substitute the x- and y-values and simplify each side.', 'A point exactly on a boundary counts only when that inequality uses ≤ or ≥.'],
      solution: pts.map(p => `~${pt(p[0], p[1])}~: ${qs.map(qq => sat(qq, p[0], p[1]) ? '✓' : '✗').join(' ')}${good.includes(p) ? ' (a solution)' : ''}`)
    };
  }
};

G['ineq-match'] = function () {
  for (;;) {
    const q1 = makeIneq('slope'), q2 = makeIneq(pick(['slope', 'vert', 'horiz', 'std']));
    if (q2.a * q1.b === q1.a * q2.b) continue;           // parallel boundaries make a dull picture
    const area = AQ.clipBox([hp(q1), hp(q2)], -8, 8, -8, 8);
    if (area.length < 3) continue;
    const variants = [[q1, q2], [Object.assign({}, q1, { op: flip(q1.op) }), q2], [q1, Object.assign({}, q2, { op: flip(q2.op) })], [Object.assign({}, q1, { op: strict(q1.op) ? q1.op + '=' : q1.op[0] }), Object.assign({}, q2, { op: strict(q2.op) ? q2.op + '=' : q2.op[0] })]];
    const text = v => v.map(q => pretty(q.b === 0 || q.a === 0 || /^y/.test(q.text) ? q.text.replace(/(<=|>=|<|>)/, q.op) : std(q.a, q.b, q.c, q.op))).join('  and  ');
    const opts = shuffle(variants.map((v, i) => ({ k: 'v' + i, l: text(v) })));
    return {
      visual: ineqPlot([q1, q2], 'the shaded solution region of a system of two linear inequalities'),
      prompt: 'The graph shows the solution region of a system of linear inequalities. Which system is it?',
      fields: [{ key: 'w', label: 'The system', kind: 'choice', options: opts, check: AQ.choiceCheck('v0', 'Check two things for each line: dashed or solid, and which side is shaded. Test a point in the shaded region in both inequalities.'), answer: text(variants[0]) }],
      hints: ['Dashed boundary lines mean < or >. Solid lines mean ≤ or ≥.', 'Pick a point inside the shaded region and test it in each system. The right system makes both inequalities true.', 'Two of the wrong choices shade the wrong side of one line; the other draws the wrong kind of line.'],
      solution: [`Boundaries: ${[q1, q2].map(q => strict(q.op) ? 'dashed' : 'solid').join(' and ')}`, 'A point in the shaded region makes both inequalities true', `The system: ~${text(variants[0]).replace(/  and  /, '~ and ~')}~`]
    };
  }
};

/* ============ keep review-sheet problems out ============
   Hashes of the final review's problems, plus one chapter-test pattern the end-behavior generator could reach
   (numbers and variables only; see AQ.isReserved). Every generator is wrapped so that a problem matching one is
   discarded and generated again. */
AQ.reserve([
  'm7:67eevf',
  'm7:11xpdt3', 'm7:1ci7kwi', 'm5:140s98l', 'm6:186kvqf', 'w4:11q69pn', 'w4:4iv01f', 'w4:11rngw0', 'w4:dyd9zs', 'm6:1ngr552', 'm6:1y88u4i',
  'm4:upozkh', 'm4:3wvcz3', 'm7:h1qner', 'm3:xyw1cs', 'm12:1cc6q6t', 'm12:1wzeuu0', 'm10:1frdaj6', 'm10:1vwtgiu', 'm4:1g2m31m', 'm4:cqpvne',
  'm4:anq6wv', 'm4:19u70o7', 'm8:1c6swo5', 'm8:1ooo2j9', 'm8:wm2wtw', 'm8:vvrjyc', 'm10:fthltu', 'm13:1mdd460', 'm13:5mxi38', 'm11:qcnq8r',
  'm5:1cy0pmu', 'm6:lzn9tn', 'm7:11i2now', 'm6:5bi3wy', 'm7:14f8a9t', 'm8:10tkpw4', 'm9:1pgychy', 'm14:hbnoed', 'm12:1t55p5m', 'm17:sbjfri',
  'm8:1s5s6n8', 'm9:1mwvxtu', 'm10:zv703y', 'm11:1x9ll28', 'm7:18rl08l', 'm8:1re75h1', 'm10:mgoaeq', 'm7:8s0ehu', 'm6:63hpb6', 'm9:150yxhn',
  'm12:1oflbog', 'm9:1nx464k', 'm8:1pitzgc', 'm5:kmd2x2', 'm5:7lc4up', 'm6:j6aa3r', 'm11:kbn5t8', 'm8:sq5juf', 'm8:4o9hkl', 'm8:d29711',
  'm5:usrc5w', 'm6:12mh6ih', 'w3:1ccsmeq', 'w3:rinbjp', 'm10:1ve1xuy', 'm10:k4fp90', 'm9:oj370', 'm9:8n229o', 'w6:in9mot', 'w6:112ngdi',
  'm9:1x853jw', 'm9:1kg09c6', 'm8:16g067w', 'm8:8m19jy', 'm8:1av97pv', 'm8:1dthx2f', 'm7:1l9tawf', 'm7:tpzhhz', 'm8:13e69h3', 'm8:9xrn27'
]);
Object.keys(G).forEach(id => {
  const make = G[id];
  if (make.guarded) return;
  const guarded = function () { let p; for (let i = 0; i < 60; i++) { p = make(); if (!p || !AQ.isReserved(p.prompt)) return p; } return p; };
  guarded.guarded = true; G[id] = guarded;
});
AQ.ineqPlot = ineqPlot;
if (typeof module !== 'undefined' && module.exports) module.exports = AQ;
})(typeof window !== 'undefined' ? window : globalThis);

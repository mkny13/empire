// Battles fought company by company. A battle is plain JSON; side 0 is always the player.
// Position matters: attacks on the side or rear hit harder and break nerve, horse beats exposed archers,
// braced foot stops horse, high ground and woods protect, and a company next to an enemy cannot slip past it.
const BW = 9, BH = 11, ROUNDS = 12, FIELD = 12;
const KIND = {
  foot:  { n: 'Foot', move: 2, range: 1, hit: 30 },
  bow:   { n: 'Archers', move: 2, range: 2, hit: 20 },
  horse: { n: 'Horse', move: 4, range: 1, hit: 32 },
  siege: { n: 'Siege engine', move: 1, range: 3, hit: 20 },
};
const PLAN = {
  press: { n: 'Press forward', d: 'Everyone advances together' },
  left:  { n: 'Strike left', d: 'Horse and wing go round their right' },
  right: { n: 'Strike right', d: 'Horse and wing go round their left' },
  hold:  { n: 'Hold the line', d: 'Brace, shoot, let them come' },
  back:  { n: 'Withdraw', d: 'Leave the field in good order' },
};
const bx = i => i % BW, by = i => Math.floor(i / BW);
// neighbours clockwise from east, -1 when off the field
const RING = Array.from({ length: BW * BH }, (_, i) => { const x = bx(i), y = by(i), o = y & 1; return [[x + 1, y], [x + o, y + 1], [x - 1 + o, y + 1], [x - 1, y], [x - 1 + o, y - 1], [x + o, y - 1]].map(([a, b]) => a >= 0 && b >= 0 && a < BW && b < BH ? b * BW + a : -1); });
const bcube = i => [bx(i) - (by(i) - (by(i) & 1)) / 2, by(i)];
const bdist = (a, b) => { const [q, r] = bcube(a), [u, v] = bcube(b), x = q - u, y = r - v; return (Math.abs(x) + Math.abs(y) + Math.abs(x + y)) / 2; };
const unitAt = (b, i) => b.units.find(u => u.at === i);
const steady = u => !u.rout;
const sideOf = (b, n) => b.units.filter(u => u.side === n);
const toward = (a, c) => { let best = 0, d = 1e9; RING[a].forEach((n, k) => { if (n >= 0 && bdist(n, c) < d) { d = bdist(n, c); best = k; } }); return best; };
const homeRow = (b, side) => side === b.top ? 0 : BH - 1;

function startBattle(s, q) { // q is the battle card: which army attacks what
  const a = s.armies.find(x => x.id === q.army), e = q.foe != null ? s.armies.find(x => x.id === q.foe) : null, k = q.city != null ? city(s, q.city) : null;
  if (!a || !(e || k) || !atWar(s, a.civ, (e || k).civ)) return null;
  const att = a.civ === 0 ? 0 : 1, def = 1 - att, g = k ? armyAt(s, k.tile, k.civ) : e, spot = (e || k).tile, foeCiv = att === 0 ? (e || k).civ : a.civ;
  const b = { army: a.id, foe: e ? e.id : null, garrison: k && g ? g.id : null, city: k ? k.id : null, att, top: k ? def : 1, civ: foeCiv, round: 1, turn: att, units: [], reserve: [[], []], land: [], walls: {}, plan: [att === 0 ? 'press' : 'hold', k && att === 0 ? 'hold' : 'press'], start: [0, 0], q: [], perk: [], lead: [], log: [], over: null, next: 1, spot };
  const local = NB[spot].map(i => s.tiles[i].t).concat(s.tiles[spot].t);
  for (let i = 0; i < BW * BH; i++) { const y = by(i), mid = y > 1 && y < BH - 2, z = rnd(s), t = local[Math.floor(rnd(s) * local.length)]; b.land.push(mid && z < .42 && t !== 'plain' ? (t === 'forest' ? 'wood' : t === 'hill' || t === 'mountain' ? 'hill' : z < .12 ? 'marsh' : 'open') : z < .06 && mid ? 'wood' : 'open'); }
  const keep = Math.floor(BW / 2); if (k) { b.keep = b.top === 0 ? keep : keep; for (let i = 0; i < BW * 2; i++) b.land[i] = 'street'; b.land[keep] = 'keep'; if (k.b.includes('walls')) for (let x = 0; x < BW; x++) { b.land[BW * 2 + x] = 'wall'; b.walls[BW * 2 + x] = Math.round(100 * k.hp / 100); } }
  const team = (n, src, civ, lead) => { const all = []; for (const [u, tough] of src) for (const t in TROOP) for (let c = 0; c < u[t]; c++) all.push({ t, hp: tough, src: u === k?.pool ? 'pool' : 'army' }); b.q[n] = might(s, civ) * (s.civs[civ].rally > s.turn ? 1.15 : 1) * (n === 1 ? [.9, 1, 1.1][s.level] : 1); b.perk[n] = lead ? [...lead.perk, lead.trait] : []; b.lead[n] = lead ? lead.name : k.mayor;
    if (k && n === def) for (let c = 0; c < 2 + Math.floor(k.pop * .4); c++) all.push({ t: c % 3 === 1 ? 'bow' : 'foot', hp: 45 + Math.round(k.hp * .2), src: 'folk' }); b.start[n] = all.length; const order = { foot: 0, horse: 1, bow: 2, siege: 3 }; all.sort((x, y) => order[x.t] - order[y.t]);
    const pickd = []; const by2 = t => all.filter(u => u.t === t); let left = [...all]; const quota = { foot: 5, horse: 3, bow: 4, siege: 3 }; for (const t in quota) by2(t).slice(0, quota[t]).forEach(u => { if (pickd.length < FIELD) { pickd.push(u); left = left.filter(x => x !== u); } }); while (pickd.length < FIELD && left.length) pickd.push(left.shift());
    b.reserve[n] = left; const top = n === b.top, row = d => top ? (k && n === def ? [2, 1, 0][d] ?? 0 : 2 - d) : BH - 3 + d; const mid = [4, 3, 5, 2, 6, 1, 7, 0, 8], wing = [0, 8, 1, 7, 2, 6]; const put = (u, rows, cols) => { for (const r of rows) for (const x of cols) { const i = row(r) * BW + x; if (!unitAt(b, i)) { spawn(b, n, u, i); return; } } };
    pickd.forEach(u => u.t === 'horse' ? put(u, [0, 1, 2], wing) : u.t === 'foot' ? put(u, [0, 1, 2], mid) : put(u, [1, 2, 0], mid)); const boss = b.units.find(u => u.side === n && u.t === 'foot') || sideOf(b, n)[0]; if (boss) boss.boss = 1; };
  const defSrc = k ? [[k.pool, 100], ...(g ? [[g, 100]] : [])] : [[e, 100]]; const A = () => team(att, [[a, 100]], a.civ, a), D = () => team(def, defSrc, (e || k).civ, g); if (att === 0) { A(); D(); } else { D(); A(); }
  fresh(b, b.turn); level(s, b, k ? (att === 0 ? oddsCity(s, a, k) : 1 - oddsCity(s, a, k)) : att === 0 ? oddsArmy(s, a, e) : 1 - oddsArmy(s, a, e)); s.battle = b; return b;
}
// Left entirely to the general, a battle should be won as often as the odds on the card say. Try it out on copies
// and shift how hard each side hits until that holds. Whatever the player then does better or worse is their own.
function level(s, b, p, tries = 70) {
  const own = b.q[0], dice = { seed: (s.seed ^ 0x5bd1e995) >>> 0 }, raw = JSON.stringify(b); let x = 0, sum = 0, n = 0; b.odds = p;
  for (let k = 0; k < tries; k++) { const c = JSON.parse(raw); c.q[0] = own * Math.exp(x); runOut(dice, c); x += .55 / Math.pow(1 + k, .55) * (p - (c.over?.win === 0 ? 1 : 0)); x = Math.max(-1.5, Math.min(1.5, x)); if (k >= tries * .4) { sum += x; n++; } }
  b.q[0] = own * Math.exp(sum / n);
}
function spawn(b, n, u, i) { b.units.push({ id: b.next++, side: n, t: u.t, hp: u.hp, nerve: 100, at: i, face: n === b.top ? 1 : 4, moved: 0, acted: 0, brace: 0, rout: 0, src: u.src }); }
const fresh = (b, side) => sideOf(b, side).forEach(u => { u.moved = 0; u.acted = 0; u.brace = 0; });
const stepCost = (b, u, i) => { const l = b.land[i]; return l === 'wall' && b.walls[i] > 0 ? (u.side === b.top ? 1 : 99) : l === 'hill' ? 2 : l === 'wood' ? (u.t === 'horse' ? 3 : 1.5) : l === 'marsh' ? 2 : 1; };
const touched = (b, u, i) => RING[i].some(n => { const e = n >= 0 && unitAt(b, n); return e && e.side !== u.side && steady(e); });
function reach(b, u) { // tiles this company can still move to; meeting an enemy ends the move
  const D = new Map([[u.at, 0]]), q = [u.at], out = new Map([[u.at, 0]]); if (u.moved || u.acted || u.rout) return out; const max = KIND[u.t].move;
  while (q.length) { q.sort((x, y) => D.get(x) - D.get(y)); const i = q.shift(); if (i !== u.at && touched(b, u, i)) continue;
    for (const n of RING[i]) { if (n < 0) continue; const o = unitAt(b, n); if (o && o.side !== u.side) continue; const d = D.get(i) + (i === u.at && touched(b, u, i) && touched(b, u, n) ? 1.5 : 0) + stepCost(b, u, n); if (d > max && !(i === u.at && d < 9)) continue; if (d < (D.get(n) ?? 1e9)) { D.set(n, d); if (d <= max) q.push(n); if (!o) out.set(n, d); } } }
  return out;
}
const canHit = (b, u, from, tile) => { const d = bdist(from, tile); return d >= 1 && d <= KIND[u.t].range && !(u.t === 'siege' && from !== u.at); };
function angle(t, from) { const k = Math.abs(toward(t.at, from) - t.face), d = Math.min(k, 6 - k); return d <= 1 ? 'front' : d === 2 ? 'side' : 'rear'; }
function forecast(b, u, t, from = u.at) { // expected damage given and taken, before luck
  const near = bdist(from, t.at) === 1, melee = near && KIND[u.t].range === 1, P = b.perk[u.side], T = b.perk[t.side], l = b.land[from], g = b.land[t.at]; const way = angle(t, from);
  const vs = { foot: { foot: 1, bow: 1.25, horse: 1.05, siege: 1.5 }, bow: { foot: .95, bow: 1, horse: 1.1, siege: .7 }, horse: { foot: .9, bow: 1.6, horse: 1, siege: 1.7 }, siege: { foot: .9, bow: 1, horse: .6, siege: 1.1 } };
  let d = KIND[u.t].hit * vs[u.t][t.t] * Math.pow(b.q[u.side] / b.q[t.side], .8) * (.5 + u.hp / 200); let shock = 1;
  if (near && KIND[u.t].range > 1) d *= .55; if (way !== 'front' && !(g === 'wall')) { d *= (way === 'rear' ? 1.6 : 1.3) * (P.includes('flanker') ? 1.25 : 1); shock = way === 'rear' ? 2 : 1.5; }
  const help = RING[t.at].filter(n => { const o = n >= 0 && unitAt(b, n); return o && o !== u && o.side === u.side && steady(o); }).length; d *= 1 + Math.min(3, help) * .1;
  if (l === 'hill' && g !== 'hill') d *= 1.15; if (g === 'hill') d /= 1.25; if (g === 'wood') d /= u.t === 'horse' ? 1.6 : 1.25; if (g === 'street' || g === 'keep') d /= 1.2; if (g === 'wall' && b.walls[t.at] > 0 && t.side === b.top) d /= u.t === 'siege' ? 1 : 1.7; if (g === 'marsh') d *= 1.15; if (l === 'marsh') d *= .8;
  if (t.brace) d /= u.t === 'horse' && way === 'front' ? 1.8 : 1.2; if (T.includes('guard')) d /= 1.12; if (t.rout) d *= 1.4;
  let back = 0; if (melee && !t.rout) back = KIND[t.t].hit * (KIND[t.t].range > 1 ? .4 : .64) * vs[t.t][u.t] * Math.pow(b.q[t.side] / b.q[u.side], .8) * (.5 + t.hp / 200) * (way === 'front' ? 1 : way === 'side' ? .55 : .3) * (t.brace && u.t === 'horse' && way === 'front' ? 1.7 : 1) / (l === 'hill' ? 1.25 : l === 'wood' ? 1.2 : 1);
  else if (!melee && t.t === 'bow' && KIND[u.t].range > 1 && bdist(from, t.at) <= 2) back = KIND.bow.hit * .5; return { d, back, shock, way };
}
const note = (b, t) => { b.log.push(t); if (b.log.length > 6) b.log.shift(); };
function hurt(s, b, u, n, shock) { u.hp -= n; u.nerve -= n * .75 * shock * (b.perk[u.side].includes('inspire') ? .7 : 1); if (u.hp <= 0) { b.units = b.units.filter(x => x !== u); note(b, `${u.side ? 'Their' : 'Our'} ${MAKE(u.t, s, u.side ? b.civ : 0).toLowerCase()} are destroyed.`); sideOf(b, u.side).forEach(o => { if (bdist(o.at, u.at) <= 2) o.nerve -= u.boss ? 22 : 9; }); return true; } if (!u.rout && u.nerve <= 20) { u.rout = 1; u.brace = 0; note(b, `${u.side ? 'Their' : 'Our'} ${MAKE(u.t, s, u.side ? b.civ : 0).toLowerCase()} break and run.`); sideOf(b, u.side).forEach(o => { if (o !== u && bdist(o.at, u.at) <= 1) o.nerve -= 8; }); } return false; }
function moveUnit(b, u, i) { if (i === u.at) return; u.face = toward(u.at, i); const r = RING[i], w = r.findIndex(n => { const e = n >= 0 && unitAt(b, n); return e && e.side !== u.side; }); u.at = i; u.moved = 1; if (w >= 0) u.face = w; else u.face = u.side === b.top ? (u.face >= 1 && u.face <= 2 ? u.face : 1) : (u.face >= 4 ? u.face : 4); checkEnd(b); }
function attack(s, b, u, t) { const f = forecast(b, u, t), z = () => .8 + rnd(s) * .4; u.face = toward(u.at, t.at); u.acted = 1; u.moved = 1; const dead = hurt(s, b, t, f.d * z(), f.shock); if (f.back && !dead) hurt(s, b, u, f.back * z(), 1); if (!dead && steady(t) && f.way !== 'front' && KIND[u.t].range === 1) t.face = toward(t.at, u.at); checkEnd(b); return f; }
function batter(s, b, u, i) { u.acted = 1; u.moved = 1; u.face = toward(u.at, i); const n = (u.t === 'siege' ? 48 : u.t === 'foot' ? 14 : 4) * (b.perk[u.side].some(p => ['engineer', 'sapper'].includes(p)) ? 1.3 : 1) * (.8 + rnd(s) * .4); b.walls[i] = Math.max(0, b.walls[i] - n); if (!b.walls[i]) note(b, 'The wall is breached!'); }
function braceUnit(u) { u.brace = 1; u.acted = 1; u.moved = 1; }

// One mind for both sides, and for any of the player's companies left to the general
function think(s, b, u) {
  if (u.rout || u.acted) return; const plan = b.plan[u.side], foes = sideOf(b, 1 - u.side), top = u.side === b.top, home = homeRow(b, u.side), away = BH - 1 - home, fwd = top ? 1 : -1;
  if (plan === 'back') { const r = [...reach(b, u).keys()].sort((x, y) => Math.abs(by(x) - home) - Math.abs(by(y) - home))[0]; if (r != null) moveUnit(b, u, r); u.acted = 1; if (by(u.at) === home && !touched(b, u, u.at)) { leave(b, u); checkEnd(b); } return; }
  const walls = Object.keys(b.walls).map(Number).filter(i => b.walls[i] > 0), storm = b.city != null && u.side === b.att, wing = u.t === 'horse' || (plan === 'left' ? bx(u.at) <= 2 : bx(u.at) >= BW - 3), flanking = (plan === 'left' || plan === 'right') && wing && u.t !== 'siege';
  let best = null, bv = -1e9; const nerve = u.hp < 40 ? 1.1 : .7;
  for (const [i, c] of reach(b, u)) { const l = b.land[i]; let pos = (l === 'hill' ? 5 : l === 'wood' && u.t !== 'horse' ? 4 : l === 'marsh' ? -5 : 0) + (l === 'wall' && top ? 9 : 0) - c * .1; const close = foes.length ? Math.min(...foes.map(e => bdist(e.at, i) + (e.rout ? 3 : 0))) : 0; const guards = RING[i].filter(n => n >= 0 && unitAt(b, n) && unitAt(b, n).side !== u.side && steady(unitAt(b, n))).length;
    if (KIND[u.t].range > 1) pos -= guards * 9;
    if (plan === 'hold') pos -= Math.max(0, Math.abs(by(i) - home) - 3) * 5 + (b.city != null && top && by(u.at) <= 2 && by(i) > 2 ? 25 : 0) + bdist(i, u.at) * .8; else if (flanking) { const x = plan === 'left' ? 0 : BW - 1, behind = foes.length ? (foes.reduce((n, e) => n + by(e.at), 0) / foes.length) : 5; pos -= (by(u.at) - behind) * fwd < 0 && Math.abs(bx(i) - x) * 2.2; pos -= Math.max(0, close - 1) * 2.2; pos -= Math.abs(by(i) - behind) * 1.2; } else pos -= Math.max(0, close - KIND[u.t].range) * 3.2;
    if (storm) { pos -= bdist(i, b.keep) * 1.6; if (i === b.keep) pos += 60; } if (b.city != null && !storm && i === b.keep && foes.some(e => bdist(e.at, i) <= 3)) pos += 14;
    if (!pos && pos !== 0) pos = 0; const front = sideOf(b, u.side).filter(o => o !== u && bdist(o.at, i) === 1).length; pos += Math.min(2, front) * 1.2;
    if (pos > bv) { bv = pos; best = { i }; }
    for (const t of foes) if (canHit(b, u, i, t.at)) { const f = forecast(b, u, t, i); const v = pos + f.d * (1 + f.shock * .25) + (f.d >= t.hp ? 22 : 0) + (t.boss ? 5 : 0) - f.back * nerve - (plan === 'hold' && KIND[u.t].range === 1 && f.way === 'front' && i !== u.at ? 7 : 0); if (v > bv) { bv = v; best = { i, t }; } }
    if (storm) for (const w of walls) if (canHit(b, u, i, w) && !(unitAt(b, w) && u.t !== 'siege' && u.t !== 'foot')) { const v = pos + (u.t === 'siege' ? 40 : u.t === 'foot' ? 11 : 0) - Math.abs(bx(w) - 4) * .8 + (100 - b.walls[w]) * .15; if (v > bv) { bv = v; best = { i, w }; } } }
  if (!best) return void (u.acted = 1); if (best.i !== u.at) moveUnit(b, u, best.i); if (b.over) return; if (best.t && b.units.includes(best.t)) attack(s, b, u, best.t); else if (best.w != null) batter(s, b, u, best.w); else if (!u.moved || u.t === 'foot') braceUnit(u); u.acted = 1;
}
const leave = (b, u) => { b.units = b.units.filter(x => x !== u); (b.gone ??= [[], []])[u.side].push({ t: u.t, hp: u.hp, src: u.src }); };
function finishSide(s, b) { // the rest of the current side acts on its plan, then the turn passes
  const ord = { siege: 0, bow: 1, horse: 2, foot: 3 }; for (const u of sideOf(b, b.turn).sort((x, y) => ord[x.t] - ord[y.t])) if (!b.over && b.units.includes(u) && !u.acted) think(s, b, u); if (!b.over) pass(s, b); }
function pass(s, b) {
  const side = b.turn, home = homeRow(b, side); if (b.city != null && side === b.att && unitAt(b, b.keep)?.side === side && steady(unitAt(b, b.keep))) { b.over = { win: side, how: 'keep' }; return; }
  const boss = sideOf(b, side).find(u => u.boss && steady(u)); for (const u of sideOf(b, side)) { u.nerve = Math.min(100, u.nerve + (boss && bdist(boss.at, u.at) <= 2 ? 9 : 4)); if (u.rout) { if (u.nerve > 45 && !touched(b, u, u.at)) { u.rout = 0; note(b, `${side ? 'Their' : 'Our'} ${MAKE(u.t, s, u.side ? b.civ : 0).toLowerCase()} rally.`); continue; } for (let m = 0; m < 2; m++) { const n = RING[u.at].filter(i => i >= 0 && !unitAt(b, i) && stepCost(b, u, i) < 9).sort((x, y) => Math.abs(by(x) - home) - Math.abs(by(y) - home))[0]; if (n != null && Math.abs(by(n) - home) <= Math.abs(by(u.at) - home)) u.at = n; } if (by(u.at) === home) leave(b, u); } }
  for (let x of [4, 3, 5, 2, 6]) if (b.reserve[side].length && sideOf(b, side).length < FIELD && !unitAt(b, home * BW + x)) spawn(b, side, b.reserve[side].shift(), home * BW + x);
  checkEnd(b); if (b.over) return; b.turn = 1 - side; if (b.turn === b.att && ++b.round > ROUNDS) { b.over = { win: 1 - b.att, how: 'dusk' }; return; } if (b.turn === 1) enemyPlan(s, b); fresh(b, b.turn);
}
function enemyPlan(s, b) { const my = sideOf(b, 1).filter(steady), foe = sideOf(b, 0).filter(steady), h = l => l.reduce((n, u) => n + u.hp, 0); if (b.city != null && b.att === 0) { b.plan[1] = 'hold'; return; } if (b.round > 3 && h(my) < h(foe) * .4) { b.plan[1] = 'back'; return; } if (b.round % 4 === 1) { const horse = my.filter(u => u.t === 'horse').length; b.plan[1] = b.att === 0 && h(my) < h(foe) * .8 ? 'hold' : horse > 1 && rnd(s) < .6 ? (rnd(s) < .5 ? 'left' : 'right') : 'press'; } }
function checkEnd(b) { if (b.over) return; for (const n of [0, 1]) { const live = sideOf(b, n).filter(steady).length + b.reserve[n].length; if (!live || live < b.start[n] * .28 && live < sideOf(b, 1 - n).filter(steady).length) { b.over = { win: 1 - n, how: live ? 'collapse' : 'rout' }; return; } } }
function runOut(s, b) { for (let k = 0; k < 40 && !b.over; k++) finishSide(s, b); return b; }
function endBattle(s) { // write the survivors back to the map
  const b = s.battle; if (!b?.over) return null; s.battle = null; const a = s.armies.find(x => x.id === b.army), e = s.armies.find(x => x.id === (b.foe ?? b.garrison)), k = b.city != null ? city(s, b.city) : null, w = b.over.win, attWon = w === b.att; const left = n => [...b.units.filter(u => u.side === n), ...b.reserve[n], ...((b.gone || [[], []])[n])]; const sum = [0, 1].map(n => ({ start: b.start[n], left: 0 }));
  const store = (n, src, u) => { if (!u) return; for (const t in TROOP) u[t] = 0; for (const c of left(n)) if (c.src === src && (c.hp >= 45 || rnd(s) < c.hp / 45)) { u[c.t]++; sum[n].left++; } }; store(b.att, 'army', a); if (k) { store(1 - b.att, 'pool', k.pool); if (e) store(1 - b.att, 'army', e); } else store(1 - b.att, 'army', e);
  const foeName = NATIONS[b.civ].adj, champ = attWon ? a : e; if (champ && troops(champ) > 0) { champ.xp = Math.min(5, champ.xp + 1); veteran(s, champ); }
  if (a && troops(a) <= 0) kill(s, a); if (e && troops(e) <= 0) kill(s, e); const tile = b.spot;
  if (k) { if (attWon && s.armies.includes(a)) { if (e && s.armies.includes(e)) { const out = NB[k.tile].find(i => s.tiles[i].t !== 'sea' && !armyAt(s, i)); if (out != null) e.tile = out; else kill(s, e); } take(s, k, a.civ); a.tile = k.tile; a.note = `Holding ${k.name}`; } else { const v = Object.values(b.walls); if (v.length) k.hp = Math.max(15, Math.min(k.hp, Math.min(...v) + 25)); else k.hp = Math.max(25, k.hp - 25); if (a && s.armies.includes(a)) a.note = `Regrouping after ${k.name}`; } }
  else { const l = attWon ? e : a, v = attWon ? a : e; if (l && s.armies.includes(l) && v) { const back = NB[l.tile].filter(i => s.tiles[i].t !== 'sea' && !armyAt(s, i) && !(cityAt(s, i) && cityAt(s, i).civ !== l.civ)).sort((x, y) => dist(y, v.tile) - dist(x, v.tile))[0]; if (back != null && !cityAt(s, l.tile)) l.tile = back; } }
  s.log.push({ turn: s.turn, who: 'Battle', text: `${w === 0 ? 'You won' : 'You lost'} the battle ${where(s, tile)} against the ${foeName} forces. ${sum[0].left} of your companies came through.`, kind: w === 0 ? 'good' : 'bad', tile }); look(s); return { win: w === 0, how: b.over.how, mine: sum[0], theirs: sum[1], city: k?.name };
}
if (typeof module !== 'undefined') Object.assign(module.exports, { startBattle, runOut, endBattle, finishSide, PLAN, KIND });

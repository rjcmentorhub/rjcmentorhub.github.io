/* RJC MentorHub, studio qualitatif : calculs (aucun accès à la page, testable seul). */
const QK = (() => {
const strip = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/* ---------- texte ---------- */
const RW = /aujourd['’]hui|[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*/gu;
const tok = t => { const R = []; for (const m of String(t).matchAll(RW)) R.push({ w: m[0], n: strip(m[0]), a: m.index, b: m.index + m[0].length }); return R };
const SUF = ['issements', 'issement', 'issaient', 'eraient', 'iraient', 'issait', 'ements', 'ement', 'ation', 'erait', 'irait', 'aient', 'eront', 'erons', 'iront', 'erai', 'erez', 'ante', 'ait', 'ant', 'ent', 'ees', 'ee', 'er', 'ez', 'on', 'ai', 'ais', 'es', 'e'];
function stem(n) {
  if (n.length < 5) return n.length === 4 && /[sx]$/.test(n) ? n.slice(0, -1) : n;
  if (n.endsWith('eaux')) n = n.slice(0, -1); else if (n.endsWith('aux')) n = n.slice(0, -2) + 'l'; else if (/[sx]$/.test(n) && !/(ss|us|is|as)$/.test(n)) n = n.slice(0, -1);
  for (const s of SUF) if (n.endsWith(s) && n.length - s.length >= 4) return n.slice(0, -s.length);
  return n;
}
const sents = t => { const R = [], re = /[^.!?…\n]+[.!?…]*/g; let m; while ((m = re.exec(t))) { let a = m.index, b = a + m[0].length; while (a < b && /\s/.test(t[a])) a++; while (b > a && /\s/.test(t[b - 1])) b--; if (b - a > 1) R.push([a, b]) } return R };
/* ---------- lois ---------- */
const LG = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, .001208650973866179, -.5395239384953e-5];
const lgam = x => { let y = x, t = x + 5.5; t -= (x + .5) * Math.log(t); let s = 1.000000000190015; for (const c of LG) s += c / ++y; return -t + Math.log(2.5066282746310005 * s / x) };
const lch = (n, k) => k < 0 || k > n ? -Infinity : lgam(n + 1) - lgam(k + 1) - lgam(n - k + 1);
function gammq(a, x) { if (x <= 0) return 1; if (x < a + 1) { let s = 1 / a, d = s, n = a; for (let i = 0; i < 500; i++) { d *= x / ++n; s += d; if (Math.abs(d) < Math.abs(s) * 1e-12) break } return 1 - s * Math.exp(-x + a * Math.log(x) - lgam(a)) } let b = x + 1 - a, c = 1e300, d = 1 / b, h = d; for (let i = 1; i < 500; i++) { const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const e = d * c; h *= e; if (Math.abs(e - 1) < 1e-12) break } return Math.exp(-x + a * Math.log(x) - lgam(a)) * h }
const pchi = (x, df) => gammq(df / 2, x / 2);
/* spécificités (Lafon) : log10 de la probabilité hypergéométrique, signé */
function spec(T, t, F, f) {
  const l = k => lch(F, k) + lch(T - F, t - k) - lch(T, t), up = f > F * t / T;
  let s = 0; if (up) for (let k = f; k <= Math.min(F, t); k++) s += Math.exp(l(k)); else for (let k = Math.max(0, t - (T - F)); k <= f; k++) s += Math.exp(l(k));
  if (s <= 0) return up ? 300 : -300; const v = -Math.log10(Math.min(1, s)); return up ? v : -v;
}
/* rapport de vraisemblance de Dunning, signé */
function g2(a, b, c, d) { const N = a + b + c + d, e = (x, r, k) => x ? x * Math.log(x * N / (r * k)) : 0; const v = 2 * (e(a, a + b, a + c) + e(b, a + b, b + d) + e(c, c + d, a + c) + e(d, c + d, b + d)); return a * d >= b * c ? v : -v }
function chi2(M) { const R = M.map(r => r.reduce((x, y) => x + y, 0)), C = M[0].map((_, j) => M.reduce((s, r) => s + r[j], 0)), N = R.reduce((x, y) => x + y, 0); let x = 0, low = 0, cells = 0; const nr = R.filter(Boolean).length, nc = C.filter(Boolean).length; M.forEach((r, i) => r.forEach((v, j) => { const e = R[i] * C[j] / N; if (e > 0) { x += (v - e) ** 2 / e; cells++; if (e < 5) low++ } })); const df = Math.max(0, (nr - 1) * (nc - 1)); return { x, df, p: df ? pchi(x, df) : 1, v: df ? Math.sqrt(x / (N * Math.min(nr - 1, nc - 1))) : 0, low: cells ? low / cells : 0, N } }
/* ---------- algèbre ---------- */
function eig(A) { const n = A.length, a = A.map(r => r.slice()), V = a.map((_, i) => a.map((_, j) => +(i === j))); for (let sw = 0; sw < 60; sw++) { let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += a[i][j] ** 2; if (off < 1e-22) break; for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { if (Math.abs(a[p][q]) < 1e-15) continue; const th = (a[q][q] - a[p][p]) / (2 * a[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c; for (let k = 0; k < n; k++) { const x = a[k][p], y = a[k][q]; a[k][p] = c * x - s * y; a[k][q] = s * x + c * y } for (let k = 0; k < n; k++) { const x = a[p][k], y = a[q][k]; a[p][k] = c * x - s * y; a[q][k] = s * x + c * y } for (let k = 0; k < n; k++) { const x = V[k][p], y = V[k][q]; V[k][p] = c * x - s * y; V[k][q] = s * x + c * y } } } const o = a.map((r, i) => [r[i], i]).sort((x, y) => y[0] - x[0]); return { val: o.map(x => x[0]), vec: o.map(([, i]) => V.map(r => r[i])) } }
/* analyse factorielle des correspondances : M lignes × colonnes (colonnes peu nombreuses) */
function ca(M) {
  if (M[0].length > M.length) { const t = ca(M[0].map((_, j) => M.map(r => r[j]))); return { val: t.val, pct: t.pct, row: t.col, col: t.row, rm: t.cm, cm: t.rm } }
  const n = M.length, p = M[0].length, r = M.map(x => x.reduce((a, b) => a + b, 0)), c = M[0].map((_, j) => M.reduce((s, x) => s + x[j], 0)), N = r.reduce((a, b) => a + b, 0);
  const S = M.map((x, i) => x.map((v, j) => r[i] && c[j] ? (v / N - r[i] * c[j] / N / N) / Math.sqrt(r[i] * c[j] / N / N) : 0));
  const B = c.map((_, i) => c.map((_, j) => S.reduce((s, x) => s + x[i] * x[j], 0))), E = eig(B), k = Math.max(1, Math.min(n, p) - 1), tot = E.val.slice(0, k).reduce((a, b) => a + Math.max(0, b), 0) || 1;
  const ax = E.val.slice(0, k).map((v, a) => ({ l: Math.max(0, v), v: E.vec[a] }));
  return { val: ax.map(a => a.l), pct: ax.map(a => a.l / tot * 100), row: S.map((x, i) => ax.map(a => r[i] ? x.reduce((s, v, j) => s + v * a.v[j], 0) / Math.sqrt(r[i] / N) : 0)), col: c.map((q, j) => ax.map(a => q ? a.v[j] * Math.sqrt(a.l) / Math.sqrt(q / N) : 0)), rm: r.map(x => x / N), cm: c.map(x => x / N) };
}
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
/* classification descendante hiérarchique (principe de Reinert). U : tableau d'unités, chacune = indices de mots distincts */
function chd(U, m, K, minPct = 5) {
  const split = I => {
    const c = new Float64Array(m); let N = 0; I.forEach(i => U[i].forEach(j => { c[j]++; N++ })); if (!N) return null;
    const rnd = rng(7); let x = Float64Array.from({ length: m }, () => rnd() - .5); const sc = Float64Array.from(c, v => Math.sqrt(v / N)); let sco = null;
    for (let it = 0; it < 120; it++) {
      let d = 0; for (let j = 0; j < m; j++) d += x[j] * sc[j]; for (let j = 0; j < m; j++) x[j] -= d * sc[j];
      const y = I.map(i => { let s = 0; for (const j of U[i]) s += x[j] / Math.sqrt(c[j]); return U[i].length ? s / Math.sqrt(U[i].length) : 0 });
      const z = new Float64Array(m); I.forEach((i, k) => { for (const j of U[i]) z[j] += y[k] / Math.sqrt(U[i].length * c[j]) });
      let nn = 0; for (let j = 0; j < m; j++) nn += z[j] * z[j]; nn = Math.sqrt(nn); sco = y; if (nn < 1e-12) return null; let df = 0; for (let j = 0; j < m; j++) { z[j] /= nn; df += Math.abs(z[j] - x[j]) } x = z; if (df < 1e-7) break;
    }
    const o = I.map((i, k) => [i, sco[k] / Math.sqrt(U[i].length || 1)]).filter(e => U[e[0]].length).sort((a, b) => a[1] - b[1]).map(e => e[0]); if (o.length < 4) return null;
    const k1 = new Float64Array(m); let R1 = 0, A = 0, B = 0; for (let j = 0; j < m; j++) if (c[j]) B += c[j];
    const chi = () => R1 && R1 < N ? N * (A / R1 + B / (N - R1) - 1) : 0;
    const mv = (i, s) => { for (const j of U[i]) { const a = k1[j], b = c[j] - a; k1[j] += s; A += ((a + s) ** 2 - a * a) / c[j]; B += ((b - s) ** 2 - b * b) / c[j]; R1 += s } };
    let best = -1, at = 0; o.forEach((i, k) => { mv(i, 1); if (k < o.length - 1) { const x = chi(); if (x > best) { best = x; at = k } } });
    for (let k = o.length - 1; k > at; k--) mv(o[k], -1);
    const inA = new Set(o.slice(0, at + 1)); let cur = chi();
    for (let pass = 0; pass < 12; pass++) { let ch = 0; for (const i of o) { const s = inA.has(i) ? -1 : 1; if (s < 0 && inA.size < 2 || s > 0 && inA.size > o.length - 2) continue; mv(i, s); const x = chi(); if (x > cur + 1e-9) { cur = x; s < 0 ? inA.delete(i) : inA.add(i); ch++ } else mv(i, -s) } if (!ch) break }
    return { a: o.filter(i => inA.has(i)), b: o.filter(i => !inA.has(i)), chi: cur };
  };
  const root = { u: U.map((_, i) => i).filter(i => U[i].length), k: null }, min = Math.max(2, Math.round(root.u.length * minPct / 100)); let leaves = [root];
  while (leaves.length < K) { const c = leaves.filter(l => !l.stop && l.u.length >= 2 * min).sort((a, b) => b.u.length - a.u.length)[0]; if (!c) break; const s = split(c.u); if (!s || s.a.length < min || s.b.length < min) { c.stop = 1; continue } c.k = [{ u: s.a, k: null }, { u: s.b, k: null }]; c.chi = s.chi; leaves = leaves.flatMap(l => l === c ? c.k : [l]) }
  const n = root.u.length, tot = new Float64Array(m); root.u.forEach(i => U[i].forEach(j => tot[j]++));
  const cl = leaves.map((l, q) => { l.id = q + 1; const k = new Float64Array(m); l.u.forEach(i => U[i].forEach(j => k[j]++)); const L = l.u.length; const w = []; for (let j = 0; j < m; j++) { if (!tot[j] || tot[j] === n) continue; const a = k[j], b = L - a, c = tot[j] - a, d = n - L - c, den = L * (n - L) * tot[j] * (n - tot[j]); if (!den) continue; const x = n * (a * d - b * c) ** 2 / den; w.push([j, a * d >= b * c ? x : -x, a]) } return { id: q + 1, u: l.u, w: w.sort((x, y) => y[1] - x[1]) } });
  return { root, cl, n };
}
/* graphe : arbre couvrant maximal, communautés, disposition */
function mst(n, E) { const p = Array.from({ length: n }, (_, i) => i), f = x => p[x] === x ? x : p[x] = f(p[x]); return E.slice().sort((a, b) => b[2] - a[2]).filter(([a, b]) => { const x = f(a), y = f(b); if (x === y) return false; p[x] = y; return true }) }
function comm(n, E) { const W = E.reduce((s, e) => s + e[2], 0) || 1, D = new Array(n).fill(0); E.forEach(([a, b, w]) => { D[a] += w; D[b] += w }); let C = D.map((d, i) => ({ m: [i], d })), id = D.map((_, i) => i); const X = C.map(() => new Map()); E.forEach(([a, b, w]) => { X[a].set(b, (X[a].get(b) || 0) + w); X[b].set(a, (X[b].get(a) || 0) + w) }); for (; ;) { let best = 1e-12, A = -1, B = -1; X.forEach((m, i) => { if (C[i]) m.forEach((w, j) => { if (j > i && C[j]) { const q = w / W - C[i].d * C[j].d / (2 * W * W); if (q > best) { best = q; A = i; B = j } } }) }); if (A < 0) break; C[A].m.push(...C[B].m); C[A].d += C[B].d; X[B].forEach((w, j) => { if (j === A) return; X[A].set(j, (X[A].get(j) || 0) + w); X[j].set(A, (X[j].get(A) || 0) + w); X[j].delete(B) }); X[A].delete(B); C[B] = null } C.filter(Boolean).sort((a, b) => b.m.length - a.m.length).forEach((c, k) => c.m.forEach(i => id[i] = k)); return id }
function force(n, E, W, H, it = 400, gx = 62, gy = 30) { const r = rng(11), P = Array.from({ length: n }, (_, i) => { const a = i * 2.39996, q = Math.sqrt((i + .5) / n); return [W / 2 + W * .42 * q * Math.cos(a) + r(), H / 2 + H * .42 * q * Math.sin(a) + r()] }), k = .85 * Math.sqrt(W * H / Math.max(1, n)), mx = Math.max(...E.map(e => e[2]), 1e-9); for (let s = 0; s < it; s++) { const T = 40 * (1 - s / it) + .5, F = P.map(() => [0, 0]); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const dx = P[i][0] - P[j][0], dy = P[i][1] - P[j][1], d = Math.hypot(dx, dy) || .1, f = k * k / d / d; F[i][0] += dx * f; F[i][1] += dy * f; F[j][0] -= dx * f; F[j][1] -= dy * f } E.forEach(([a, b, w]) => { const dx = P[a][0] - P[b][0], dy = P[a][1] - P[b][1], d = Math.hypot(dx, dy) || .1, f = d / k * (.4 + .6 * w / mx); F[a][0] -= dx * f; F[a][1] -= dy * f; F[b][0] += dx * f; F[b][1] += dy * f }); P.forEach((p, i) => { F[i][0] += (W / 2 - p[0]) * .08; F[i][1] += (H / 2 - p[1]) * .12; const d = Math.hypot(...F[i]) || 1, q = Math.min(d, T) / d; p[0] += F[i][0] * q; p[1] += F[i][1] * q }) }
  /* mise à l'échelle dans le cadre, sans écraser les points contre les bords */
  [[0, 60, W], [1, 40, H]].forEach(([c, m, L]) => { const v = P.map(p => p[c]), a = Math.min(...v), z = Math.max(...v) - a; P.forEach(p => { p[c] = z > 1e-6 ? m + (p[c] - a) / z * (L - 2 * m) : L / 2 }) });
  for (let s = 0; s < 80; s++) { let mv = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const dx = P[j][0] - P[i][0], dy = P[j][1] - P[i][1], ox = gx - Math.abs(dx), oy = gy - Math.abs(dy); if (ox <= 0 || oy <= 0) continue; mv = 1; const c = ox / gx < oy / gy ? 0 : 1, q = (c ? oy : ox) / 2 * ((c ? dy : dx) < 0 ? -1 : 1); P[i][c] -= q; P[j][c] += q } P.forEach(p => { p[0] = Math.max(40, Math.min(W - 40, p[0])); p[1] = Math.max(26, Math.min(H - 14, p[1])) }); if (!mv) break }
  return P }
/* sujets latents (LDA, échantillonnage de Gibbs) */
function lda(D, V, K, it = 300) { const r = rng(5), al = 50 / K / 10, be = .05, nd = D.map(() => new Array(K).fill(0)), nw = Array.from({ length: K }, () => new Float64Array(V)), nt = new Array(K).fill(0), Z = D.map((d, i) => d.map(w => { const z = r() * K | 0; nd[i][z]++; nw[z][w]++; nt[z]++; return z })); const p = new Array(K); for (let s = 0; s < it; s++) D.forEach((d, i) => d.forEach((w, j) => { let z = Z[i][j]; nd[i][z]--; nw[z][w]--; nt[z]--; let S = 0; for (let k = 0; k < K; k++) { S += (nd[i][k] + al) * (nw[k][w] + be) / (nt[k] + V * be); p[k] = S } const u = r() * S; z = 0; while (p[z] < u) z++; Z[i][j] = z; nd[i][z]++; nw[z][w]++; nt[z]++ })); return { nd, nw, nt } }
/* richesse et lisibilité */
const syl = w => { w = strip(w); let n = (w.match(/[aeiouyœæ]+/g) || []).length; if (n > 1 && /[^aeiouy](e|es|ent)$/.test(w)) n--; return Math.max(1, n) };
function rich(t) { const T = tok(t), N = T.length, F = new Map(); T.forEach(x => F.set(x.n, (F.get(x.n) || 0) + 1)); const V = F.size, h = [...F.values()].filter(x => x === 1).length, S = Math.max(1, sents(t).length), sy = T.reduce((s, x) => s + syl(x.w), 0); let q = 0, c = 0; const w = Math.min(50, N); for (let i = 0; i + w <= N; i++) { q += new Set(T.slice(i, i + w).map(x => x.n)).size / w; c++ } return { N, V, h, ttr: N ? V / N : 0, mattr: c ? q / c : 0, guiraud: N ? V / Math.sqrt(N) : 0, sl: N / S, flesch: N ? 207 - 1.015 * N / S - 73.6 * sy / N : 0 } }
/* ---------- similarité et classification ascendante ---------- */
const sim = { jaccard: (a, b) => { let i = 0, u = 0; a.forEach((x, k) => { if (x || b[k]) u++; if (x && b[k]) i++ }); return u ? i / u : 0 }, sorensen: (a, b) => { let i = 0, s = 0; a.forEach((x, k) => { s += (x ? 1 : 0) + (b[k] ? 1 : 0); if (x && b[k]) i++ }); return s ? 2 * i / s : 0 }, pearson: (a, b) => { const n = a.length, ma = a.reduce((x, y) => x + y, 0) / n, mb = b.reduce((x, y) => x + y, 0) / n; let s = 0, u = 0, v = 0; a.forEach((x, k) => { s += (x - ma) * (b[k] - mb); u += (x - ma) ** 2; v += (b[k] - mb) ** 2 }); return u && v ? s / Math.sqrt(u * v) : 0 } };
function hclust(D, link = 'avg') { let C = D.map((_, i) => ({ m: [i], h: 0 })); const d = (a, b) => { const v = a.m.flatMap(i => b.m.map(j => D[i][j])); return link === 'max' ? Math.max(...v) : link === 'min' ? Math.min(...v) : v.reduce((x, y) => x + y, 0) / v.length }; while (C.length > 1) { let b = Infinity, A = 0, B = 1; for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) { const v = d(C[i], C[j]); if (v < b - 1e-12) { b = v; A = i; B = j } } const n = { m: [...C[A].m, ...C[B].m], h: b, k: [C[A], C[B]] }; C = C.filter((_, i) => i !== A && i !== B).concat(n) } return C[0] }
const cut = (t, k) => { let L = [t]; while (L.length < k) { const c = L.filter(x => x.k).sort((a, b) => b.h - a.h)[0]; if (!c) break; L = L.flatMap(x => x === c ? c.k : [x]) } return L.map(x => x.m) };
function mds(D) { const n = D.length, s = D.map(r => r.map(v => v * v)), r = s.map(x => x.reduce((a, b) => a + b, 0) / n), g = r.reduce((a, b) => a + b, 0) / n, E = eig(s.map((x, i) => x.map((v, j) => -.5 * (v - r[i] - r[j] + g)))); return D.map((_, i) => [0, 1].map(k => (E.vec[k]?.[i] || 0) * Math.sqrt(Math.max(0, E.val[k] || 0)))) }
/* ---------- accord entre codeurs ---------- */
function kappa(a, b) { const n = a.length, V = [...new Set([...a, ...b])]; let o = 0, e = 0; a.forEach((x, i) => o += x === b[i]); o /= n; V.forEach(v => e += a.filter(x => x === v).length * b.filter(x => x === v).length / n / n); return { po: o, pe: e, k: e === 1 ? 1 : (o - e) / (1 - e) } }
/* alpha de Krippendorff nominal : U = unités, chacune la liste des valeurs données (sans les absences) */
function kalpha(U) { const nc = new Map(); let n = 0, Do = 0; U.filter(u => u.length > 1).forEach(u => { const c = new Map(); u.forEach(v => { c.set(v, (c.get(v) || 0) + 1); nc.set(v, (nc.get(v) || 0) + 1) }); n += u.length; let s = 0; c.forEach(x => s += x * (u.length - x)); Do += s / (u.length - 1) }); let De = 0; nc.forEach(x => De += x * (n - x)); De /= n - 1; return De ? 1 - Do / De : 1 }
/* ---------- analyse quali-quantitative comparée (Ragin) ---------- */
const calib = (x, lo, mid, hi) => { const z = x >= mid ? (x - mid) * 3 / (hi - mid) : (x - mid) * 3 / (mid - lo); return 1 / (1 + Math.exp(-z)) };
function qmc(ON, DC, n) { // ON, DC : tableaux de bits (nombre) ; renvoie les combinaisons minimales [valeur, masque des positions indifférentes]
  if (!ON.length) return []; let cur = new Map([...ON, ...DC].map(v => [v + '|0', [v, 0]])); const PI = []; while (cur.size) { const used = new Set(), nx = new Map(), L = [...cur.values()]; for (const [v, m] of L) for (let b = 0; b < n; b++) { const B = 1 << b; if (m & B) continue; const o = (v ^ B) + '|' + m; if (cur.has(o)) { used.add(v + '|' + m); used.add(o); const q = [v & ~B, m | B]; nx.set(q.join('|'), q) } } cur.forEach((x, k) => { if (!used.has(k)) PI.push(x) }); cur = nx }
  const cov = PI.map(([v, m]) => ON.filter(o => (o & ~m) === (v & ~m))), P = PI.map((p, i) => [p, cov[i]]).filter(x => x[1].length), need = new Set(ON); const bits = x => { let c = 0; while (x) { c += x & 1; x >>= 1 } return c }; P.sort((a, b) => b[1].length - a[1].length || bits(b[0][1]) - bits(a[0][1]));
  if (P.length <= 18) for (let k = 1; k <= P.length; k++) { let best = null; const go = (i, S, c) => { if (S.length === k) { if (c.size === need.size) { const l = S.reduce((s, x) => s + n - bits(P[x][0][1]), 0); if (!best || l < best.l) best = { l, S: S.slice() } } return } for (let j = i; j < P.length; j++) go(j + 1, [...S, j], new Set([...c, ...P[j][1]])) }; go(0, [], new Set()); if (best) return best.S.map(i => P[i][0]) }
  const S = []; while (need.size) { const q = P.map(p => [p, p[1].filter(o => need.has(o)).length]).sort((a, b) => b[1] - a[1])[0]; S.push(q[0][0]); q[0][1].forEach(o => need.delete(o)) } return S;
}
function qca(X, Y, { cons = .8, freq = 1 } = {}) { // X : cas × conditions (0 à 1), Y : résultat (0 à 1)
  const n = X[0].length, mem = (x, v, m = 0) => { let r = 1; for (let j = 0; j < n; j++) if (!(m >> j & 1)) r = Math.min(r, v >> j & 1 ? x[j] : 1 - x[j]); return r };
  const cc = M => { const a = M.reduce((s, m, i) => s + Math.min(m, Y[i]), 0), sx = M.reduce((x, y) => x + y, 0), sy = Y.reduce((x, y) => x + y, 0); return { cons: sx ? a / sx : 0, cov: sy ? a / sy : 0 } };
  const rows = []; for (let v = 0; v < 1 << n; v++) { const M = X.map(x => mem(x, v)), cas = M.map((m, i) => m > .5 ? i : -1).filter(i => i >= 0), c = cc(M); rows.push({ v, cas, cons: c.cons, out: cas.length < freq ? null : c.cons >= cons ? 1 : 0 }) }
  const ON = rows.filter(r => r.out === 1).map(r => r.v), RM = rows.filter(r => r.out === null).map(r => r.v);
  const sol = L => { const T = L.map(([v, m]) => { const M = X.map(x => mem(x, v, m)); return { v, m, M, ...cc(M), cas: M.map((q, i) => q > .5 ? i : -1).filter(i => i >= 0) } }); const A = X.map((_, i) => Math.max(0, ...T.map(t => t.M[i]))); T.forEach((t, k) => { const O = X.map((_, i) => Math.max(0, ...T.filter((_, q) => q !== k).map(u => u.M[i]))); t.uniq = cc(A).cov - (T.length > 1 ? cc(O).cov : 0) }); return { T, ...cc(A) } };
  const nec = []; for (let j = 0; j < n; j++) for (const s of [1, 0]) { const M = X.map(x => s ? x[j] : 1 - x[j]), c = cc(M); nec.push({ j, s, cons: c.cov, cov: c.cons }) }
  return { rows, cplx: sol(qmc(ON, [], n)), pars: sol(qmc(ON, RM, n)), nec };
}
/* évocations hiérarchisées (Vergès) : L = liste de listes ordonnées */
function evoc(L, fmin) { const F = new Map(); L.forEach(l => l.forEach((w, i) => { const k = strip(w.trim()); if (!k) return; const o = F.get(k) || { w: w.trim(), n: 0, r: 0 }; o.n++; o.r += i + 1; F.set(k, o) })); const A = [...F.values()].map(o => ({ w: o.w, n: o.n, r: o.r / o.n })); const N = A.reduce((s, o) => s + o.n, 0), rm = A.reduce((s, o) => s + o.r * o.n, 0) / (N || 1), K = A.filter(o => o.n >= 2), fm = fmin || (K.length ? K.reduce((s, o) => s + o.n, 0) / K.length : 1); return { A, rm, fm, z: o => o.n >= fm ? o.r <= rm ? 0 : 1 : o.r <= rm ? 2 : 3 } }
/* ---------- archives .zip (Word, QDPX) ---------- */
const CT = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ c >>> 1 : c >>> 1; t[n] = c } return t })();
const crc = u => { let c = ~0; for (let i = 0; i < u.length; i++) c = CT[(c ^ u[i]) & 255] ^ c >>> 8; return ~c >>> 0 };
function zip(F) { const te = new TextEncoder(), P = [], C = []; let o = 0; F.forEach(([n, d]) => { const N = te.encode(n), D = typeof d === 'string' ? te.encode(d) : d, k = crc(D); const h = (sig, x) => { const b = new DataView(new ArrayBuffer(x ? 46 : 30)); let p = 0; const w = (v, s) => { s === 2 ? b.setUint16(p, v, true) : b.setUint32(p, v, true); p += s }; w(sig, 4); if (x) w(20, 2); w(20, 2); w(0x800, 2); w(0, 2); w(0, 2); w(0x5A21, 2); w(k, 4); w(D.length, 4); w(D.length, 4); w(N.length, 2); w(0, 2); if (x) { w(0, 2); w(0, 2); w(0, 2); w(0, 4); w(o, 4) } return new Uint8Array(b.buffer) }; P.push(h(0x04034b50), N, D); C.push(h(0x02014b50, 1), N); o += 30 + N.length + D.length }); const cs = C.reduce((s, x) => s + x.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, F.length, true); e.setUint16(10, F.length, true); e.setUint32(12, cs, true); e.setUint32(16, o, true); const A = [...P, ...C, new Uint8Array(e.buffer)], R = new Uint8Array(A.reduce((s, x) => s + x.length, 0)); let q = 0; A.forEach(x => { R.set(x, q); q += x.length }); return R }
return { strip, tok, stem, sents, lch, pchi, spec, g2, chi2, eig, ca, chd, mst, comm, force, lda, rich, sim, hclust, cut, mds, kappa, kalpha, calib, qmc, qca, evoc, zip, rng };
})();
if (typeof module !== 'undefined') module.exports = QK;

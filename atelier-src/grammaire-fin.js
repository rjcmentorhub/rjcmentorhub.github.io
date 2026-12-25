// Fin de grammaire.js : charge Grammalecte dans un Worker et répond aux paragraphes envoyés par atelier.js. Construction : voir README.md.
{ const G = new URL('data/grammaire/', self.location.href).href, journal = console.log; console.log = () => {};
  const SANS = ['typo', 'apos', 'eepi', 'esp', 'tab', 'nbsp', 'maj', 'minis', 'num', 'virg', 'nf', 'chim', 'date', 'html', 'md', 'liga', 'unit']; // typographie : bruit inutile, le mémoire garde la sienne
  const vus = new Map(); let pret = false;
  const demarre = () => { const f = n => { const t = helpers.loadFile(G + n); if (!t || t[0] !== '{' && t[0] !== '[') throw new Error(n); return t };
    conj.init(f('conj_data.json')); phonet.init(f('phonet_data.json')); mfsp.init(f('mfsp_data.json')); gc_engine.load('JavaScript', 'aHSL', G); if (!gc_engine.getSpellChecker()) throw new Error('dictionnaire');
    gc_engine.setOptions(new Map(SANS.map(x => [x, false]))); pret = true };
  const juge = t => { if (!vus.has(t)) { if (vus.size > 3000) vus.clear();
      vus.set(t, gc_engine.parse(t, 'FR', false, null, false).map(e => ({ start: e.nStart, end: e.nEnd, kind: 'spelling', ruleId: 'g:' + e.sRuleId, message: e.sMessage, replacements: e.aSuggestions.filter(x => x && x !== t.slice(e.nStart, e.nEnd)).slice(0, 5) }))) } return vus.get(t) };
  onmessage = ({ data: { n, segments } }) => { try { if (!pret) demarre(); postMessage({ n, r: segments.flatMap(s => juge(s.text).map(x => ({ ...x, segmentId: s.id }))) }) } catch (e) { postMessage({ n, erreur: String(e?.message || e) }) } } }

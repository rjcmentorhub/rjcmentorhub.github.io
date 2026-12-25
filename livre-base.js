/* RJC MentorHub : ce que livre.js, livre-doc.js et livre-com.js attendent de la page qui les ouvre.
   Chargé par atelier.html ; index.html a déjà les mêmes fonctions. */
const CDN = 'https://cdn.jsdelivr.net/npm/', libs = {};
const addJs = (u, h) => libs[u] ??= new Promise((y, n) => { const s = document.createElement('script'); s.src = CDN + u; s.integrity = 'sha256-' + h; s.crossOrigin = 'anonymous'; s.onload = y; s.onerror = () => { delete libs[u]; n({ m: 'lecteur indisponible, vérifiez votre connexion' }) }; document.head.append(s) });
const openPdf = () => Promise.reject({ m: 'type de fichier non pris en charge' }); // ici, seulement des documents Word
const fmtD = t => t ? new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
/* retrouver un extrait : on compare seulement lettres et chiffres, sans accents ni espaces */
function textIdx(T) { let s = ''; const at = []; T.forEach((t, i) => { for (let k = 0; k < t.length; k++) for (const c of t[k].normalize('NFKD').toLowerCase()) if (/[\p{L}\p{N}]/u.test(c)) { s += c; at.push([i, k]) } }); return { s, at } }
addEventListener('popstate', () => { if (window.rjLivre?.on()) rjLivre.close(true) });

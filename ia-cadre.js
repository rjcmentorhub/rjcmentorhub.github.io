/* L'assistant du mentor pour une page autre que index.html (atelier.html) : le site est chargé dans un cadre caché, au premier appel seulement.
   Usage : const ia = await rjIACadre(); const b = await ia.commenter({ u, id: 't_' + doc, file, titre });
   La page appelante doit autoriser frame-src 'self'. */
window.rjIACadre = (() => {
  let p;
  return () => p ??= new Promise((y, n) => {
    const c = document.createElement('iframe'), fin = m => { clearInterval(t); c.remove(); p = null; n({ m }) };
    c.hidden = true; c.title = ''; c.setAttribute('aria-hidden', 'true'); c.src = 'index.html#mentor';
    const t0 = Date.now(), t = setInterval(() => {
      const ia = c.contentWindow?.rjIA;
      if (ia) { clearInterval(t); ia.pret().then(() => y(ia), e => fin(e?.m || 'L\'assistant n\'a pas pu démarrer.')) }
      else if (Date.now() - t0 > 45000) fin('L\'assistant n\'a pas pu démarrer. Vérifiez votre connexion, puis réessayez.');
    }, 200);
    document.body.append(c);
  });
})();

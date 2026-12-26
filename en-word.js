/* RJC MentorHub : met un dépôt texte ou image dans un document Word, une seule fois, à la première ouverture (atelier.js).
   Ce Word devient le document de travail ; le fichier déposé n'est jamais modifié. Tout se passe dans le navigateur. */
window.rjEnWord = (() => {
const net = s => String(s).replace(/[^\t\x20-\ud7ff\ue000-\ufffd\ud800-\udfff]/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const para = t => '<w:p><w:r><w:t xml:space="preserve">' + net(t) + '</w:t></w:r></w:p>';
const zip = () => addJs('jszip@3.10.2/dist/jszip.min.js', 'f4ObLUaIuEXBBev10vmAMHX5HqD+cr2qwXbDoE3T0sE=');
async function dans(corps, photo) { // corps : les paragraphes, posés dans le modèle vide du site
  await zip(); const z = await JSZip.loadAsync(await (await fetch('data/vierge.docx')).blob()), n = 'word/document.xml', r = 'word/_rels/document.xml.rels';
  z.file(n, (await z.file(n).async('string')).replace(/<w:body>[\s\S]*?(?=<w:sectPr)/, () => '<w:body>' + corps));
  if (photo) { z.file('word/media/rj1.jpeg', photo); z.file(r, (await z.file(r).async('string')).replace('</Relationships>', '<Relationship Id="rj1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/rj1.jpeg"/></Relationships>')) }
  return z.generateAsync({ type: 'blob', compression: 'DEFLATE' }) }
const texte = t => dans(t.split(/\r?\n/).map(para).join(''));
async function image(f, nom) {
  const m = await createImageBitmap(f), k = Math.min(1, 1800 / Math.max(m.width, m.height)), c = document.createElement('canvas'); c.width = m.width * k; c.height = m.height * k;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(m, 0, 0, c.width, c.height);
  const b = await new Promise((y, n) => c.toBlob(b => b ? y(b) : n(new Error('image')), 'image/jpeg', .85));
  const l = Math.min(9070, c.width * 15, 11600 * c.width / c.height), cx = Math.round(l * 635), cy = Math.round(l * c.height / c.width * 635); // la page a 9070 × 11600 vingtièmes de point utiles
  return dans(`<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="1" name="Image 1" descr="${net(nom)}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="1" name="rj1"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="rj1"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>` + para('Image déposée : ' + nom) + para(''), b) }

/* le type vient du contenu : l'adresse d'un fichier ne donne pas toujours son nom */
async function type(f) { const s = String.fromCharCode(...new Uint8Array(await f.slice(0, 1024).arrayBuffer()));
  if (s.startsWith('PK')) return 'docx'; if (s.includes('%PDF-')) return 'pdf'; if (s.startsWith('\xd0\xcf\x11\xe0')) return 'doc';
  return s.startsWith('\x89PNG') || s.startsWith('\xff\xd8') || s.startsWith('GIF8') || s.startsWith('RIFF') && s.slice(8, 12) === 'WEBP' || /^image\//.test(f.type) ? 'img' : 'txt' }
const ext = async f => { const k = await type(f); return k === 'img' ? (f.type.split('/')[1] || 'png').replace('jpeg', 'jpg') : k };
async function de(f, nom) { const k = await type(f); if (k === 'docx') return f; if (k === 'img') return image(f, nom);
  if (k !== 'txt') throw { m: k === 'pdf' ? 'Ce fichier est un PDF : ouvrez-le depuis la liste des dépôts.' : 'Ce fichier est dans un ancien format (.doc) ou protégé par un mot de passe. Enregistrez-le en .docx, puis déposez-le à nouveau.' };
  const b = await f.arrayBuffer(); let t; try { t = new TextDecoder('utf-8', { fatal: true }).decode(b) } catch { t = new TextDecoder('windows-1252').decode(b) } return texte(t) }
return { de, texte, type, ext };
})();

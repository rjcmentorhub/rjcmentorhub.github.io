# Éditeur de documents en ligne

`atelier.html`, `atelier.js` et `moteur-word.js` forment l'éditeur Word partagé entre l'étudiant et son encadreur.
`moteur-word.js` et `moteur-word.css` viennent de [SuperDoc](https://github.com/superdoc/docx-editor) 1.47.7, sans modification,
sous licence AGPL-3.0 (texte dans `LICENSE-SuperDoc.txt`). Ces trois fichiers de l'éditeur sont donc aussi sous AGPL-3.0.

Reconstruire :

    npm install --legacy-peer-deps superdoc@1.47.7 yjs@13.6.33 y-prosemirror@1.3.7 y-protocols@1.0.7 vue@3 \
      prosemirror-model prosemirror-state prosemirror-transform prosemirror-view @hocuspocus/provider@2 pdfjs-dist@5.5 esbuild
    npx esbuild moteur.js --bundle --minify --format=iife --legal-comments=eof --outfile=../moteur-word.js
    cp node_modules/superdoc/dist/style.css ../moteur-word.css

Ne pas passer à SuperDoc 2 sans relire sa licence : son moteur n'est plus sous AGPL.

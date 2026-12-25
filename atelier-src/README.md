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

## Correcteur

Tout se passe dans le navigateur, le texte n'est envoyé nulle part.

- `orthographe.js` : Hunspell (`hunspell-asm` 4.0.2, MIT) avec le dictionnaire de Grammalecte (`dictionary-fr` 3.0.0, MPL-2.0, `LICENSE-dictionnaire.txt`), lu dans `data/fr-aff.txt` et `data/fr-dic.txt`.
- `grammaire.js` et `data/grammaire/` : [Grammalecte](https://grammalecte.net) 2.3.0, GPL-3.0 (`LICENSE-Grammalecte.txt`), sources prises sur https://github.com/Pofilo/grammalecte.

Reconstruire l'orthographe :

    npm install hunspell-asm@4.0.2 dictionary-fr@3.0.0 esbuild
    npx esbuild orthographe.js --bundle --minify --format=iife --platform=browser --main-fields=main --legal-comments=eof --outfile=../orthographe.js

Reconstruire la grammaire : dans les sources de Grammalecte, `python3 make.py fr -d -js`, puis mettre bout à bout, depuis `grammalecte-js/`,
graphspell/{helpers,str_transform,char_player,lexgraph_fr,ibdawg,spellchecker}, text, graphspell/tokenizer, fr/{conj,mfsp,phonet,cregex,gc_options,gc_functions,gc_rules,gc_rules_graph,gc_engine}
et enfin `grammaire-fin.js`, et réduire avec `esbuild --minify-whitespace --minify-syntax --charset=utf8`.

# Qurb

Pour se rapprocher d'Allah, à son rythme : des leçons à ouvrir dans n'importe quel ordre, leurs textes sources, un peu de pratique. Application web installable sur iPhone et Android, utilisable hors ligne.

- Aucun compte, aucun traceur, aucune notification : la progression reste sur le téléphone.
- Les leçons sont rédigées avec une IA à partir du texte affiché. Aucun imam ne les a relues.
- Les versets, hadiths et explications ne sont jamais modifiés : chaque texte a son empreinte dans `sources/empreintes.json`.

## Développer

Node 24 ou plus récent.

```
npm ci
npm run dev
npm test
npm run build
npx playwright install webkit chromium
npm run e2e
```

`node scripts/lieux.ts` refait les images des lieux saints après un changement de leur scène, voir son en-tête.

`npm run sources:verifier` retélécharge les textes et s'arrête à la moindre différence.

| Dossier | Contenu |
|---|---|
| `sources/` | Textes téléchargés et leurs empreintes |
| `contenu/` | Leçons, rubriques et gestes, qui ne font que désigner ces textes |
| `src/coeur/` | Progression, révision, stockage, sauvegarde, audio |
| `src/scenes/` | Scènes en 3D |
| `src/ecrans/`, `src/ui/` | Interface |

## Publier

1. Réglages du dépôt, Pages, Source : GitHub Actions.
2. Réglages du dépôt, Secrets and variables, Actions, Variables : créer `PUBLIER` avec la valeur `oui`.
3. Relancer « Vérifier et publier » dans l'onglet Actions. La publication n'a lieu que si tous les tests passent.

## Sources

- Coran : traduction de Rachid Maach et explication abrégée Al-Mokhtasar, [QuranEnc.com](https://quranenc.com).
- Hadiths : [HadeethEnc.com](https://hadeethenc.com).
- Récitation : [EveryAyah.com](https://everyayah.com).
- Polices sous licence OFL (textes dans `public/licences/`) : Amiri, Amiri Quran, Readex Pro, Reem Kufi.

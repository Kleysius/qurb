# PR 3. Accueil et Apprendre : plan

> Exécution : directement dans la session, tâche par tâche (superpowers:executing-plans). Une case se coche quand c'est vérifié.

**But** : cinq onglets, une galerie d'arches où chaque leçon a une seule place, une seule chose proposée à l'accueil, des favoris, et des lumières dont on ne dessine que celles qui brillent.

**Conception** : `docs/superpowers/specs/2027-01-01-qurb-nouvelle-formule.md` (sections 2, 3, 6) et la feuille de route, PR 3. Cible visuelle : `maquette/nouvelle-formule.png`, cinquième écran.

**Approche** : un seul fichier, `contenu/rubriques.ts`, dit où vit chaque leçon et dans quel ordre les proposer ; l'accueil, Apprendre, Prière, Coran et Moi le lisent. Le paysage des arches est un seul programme 3D : il anime la grande arche, et photographie les petites. L'arche, sa géométrie dorée et ses lumières sont des dessins vectoriels, identiques sans 3D.

## Règles

- Les données restent en version 2. `favoris` est facultatif. Rien de ce que la version en ligne a écrit n'est refusé ni réduit (`tests/etats-v1.json`, `tests/etats-v2.json`).
- Pas de « 3 lus sur 12 », de total ni de pourcentage. Une rubrique n'apparaît qu'avec au moins trois contenus.
- Aucun texte religieux ajouté ni modifié.
- Un seul rendu 3D à la fois, arrêté hors écran ; version fixe complète sans 3D.
- Lisible à 360x757 en sombre et 430x932 en clair, texte agrandi et encoche compris.
- Hors de cette PR : récits, texte du jour, recherche, rubriques sans contenu.

## Ce qui risque de lui arriver, et le test qui le garde

1. Il ouvre la nouvelle version avec ses données v2 : `etats-v2.json`, écrit par la version en ligne elle-même, s'ouvre sans perte.
2. Il met une leçon en favori dans une fenêtre et une autre dans la seconde : les deux restent.
3. Il restaure une sauvegarde qui contient un genre de favori que sa version ne connaît pas encore : rien n'est refusé, rien n'est perdu, rien de vide n'est affiché.
4. Il ferme une leçon ouverte depuis Apprendre, Prière, Coran ou Moi : il retrouve cet écran, à la même hauteur.
5. Il finit la dernière leçon d'une rubrique : la première d'une autre est proposée, jamais un écran vide.

## Décisions

| Sujet | Choix |
|---|---|
| Les bases | 1, 2, 7 |
| La prière (onglet Prière) | 5, 8 à 13 |
| Le cœur | 4, 6, 14 |
| Le Coran (onglet Coran) | 3, et trois sourates |
| Ordre conseillé | bases, prière, cœur, Coran |
| Lieux saints | deux arches sous les rubriques, image fixe de la vraie scène, puis la 3D au toucher. Ce n'est pas une rubrique |
| Nombre de lumières | jamais écrit en chiffres. On les voit |
| Signe du favori | un signet, pas une étoile : les étoiles disent déjà l'avancée dans la leçon |
| Adresses | `apprendre`, `apprendre/bases`, `apprendre/coeur`, `priere/lecons` ; les anciennes restent valables |

## Tâches

### 1. Rubriques et conseil
Fichiers : `contenu/rubriques.ts`, `src/coeur/progression.ts`, `tests/rubriques.test.ts`, `tests/coeur.test.ts`.
- [ ] `interface Rubrique { id: 'bases' | 'priere' | 'coeur' | 'coran'; nom: string; sous: string; lecons: number[]; vers: string }` et `RUBRIQUES: Rubrique[]`, dans l'ordre conseillé. `vers` : l'adresse où vit la rubrique
- [ ] Tests : chaque leçon est dans une rubrique et une seule ; chaque rubrique a au moins trois contenus, sourates et gestes compris
- [ ] `conseil(e: Etat, rubriques: number[][]): { lecon: number; reprise: boolean } | null` : la leçon commencée la plus récente ; sinon la suivante non faite de la rubrique de `derniere`, en revenant au début de cette rubrique ; sinon la première non faite dans l'ordre conseillé ; `null` quand tout est fait
- [ ] Tests : 1 d'abord ; après 1, 2 ; après 2, 7 ; après 1, 2 et 7, 5 ; après 14 seule, 4 ; une leçon en cours inconnue est ignorée

### 2. Favoris
Fichiers : `src/coeur/etat.ts`, `src/coeur/favoris.ts`, `tests/favoris.test.ts`, `tests/conversion.test.ts`, `tests/etats-v2.json`.
- [ ] `Etat.favoris?: string[]`, clés `lecon:3`, dans l'ordre d'ajout. `verifier` accepte tout `genre:identifiant` court, refuse le reste et les doublons
- [ ] `estFavori(e, cle)`, `garderFavori(e, cle, oui: boolean)` : dit ce qu'on veut, jamais « l'inverse »
- [ ] Tests : états v2 de la version en ligne relus à l'identique ; aller-retour par sauvegarde ; genre inconnu gardé ; abîmé refusé

### 3. Navigation
Fichiers : `src/App.tsx`, `src/ui/app.tsx`, `src/ui/ornements.tsx`, `src/ecrans/Lieu.tsx`, `src/ecrans/Seance.tsx`.
- [ ] Cinq onglets ; `Appli.retour: string`, l'écran d'où vient la leçon ou le lieu, gardé dessous avec sa hauteur et son clavier
- [ ] Fermer et « M'arrêter là » y ramènent ; le signet est dans la barre de la leçon, à chaque étape

### 4. Paysage
Fichiers : `src/scenes/paysage.ts`, `src/scenes/paysageGlsl.ts`, `src/scenes/moteur.ts`.
- [ ] Relief, désert, mer, ciel, heure : quatre réglages, un par rubrique, passage fondu de l'un à l'autre
- [ ] `photo(cible: HTMLCanvasElement, …)` : une image fixe tirée du même contexte, sans en ouvrir un second
- [ ] Mesuré : image suivante en moins de 33 ms sur processeur ralenti quatre fois, avec la finesse adaptée

### 5. Arches et Apprendre
Fichiers : `src/ui/Arches.tsx`, `src/ui/Lecons.tsx`, `src/ecrans/Apprendre.tsx`, `src/lieux/*.webp`, `scripts/lieux.ts`, `src/style.css`.
- [ ] Galerie : une grande arche vivante, une rangée de trois, puis les deux lieux. Chaque arche a sa géométrie et ses lumières
- [ ] Rubrique : la même arche, réglée autrement, puis ses leçons avec Ouvrir, Reprendre, Relire ou Compléter
- [ ] Prière : troisième page « Leçons ». Coran : la leçon sur Al-Fatiha, avec Al-Fatiha

### 6. Accueil, Moi, bienvenue
- [ ] Accueil : carte « Continuer » avec le nom de sa rubrique, prières du jour, puis seulement ce qui est à réviser ou à sauvegarder
- [ ] Moi : façade d'arches, une par rubrique ; favoris ; leçons terminées
- [ ] Bienvenue : « L'objectif n'est pas de terminer un programme, mais de se rapprocher d'Allah chaque jour, tout au long de sa vie. »

### 7. Lumières de la salle
Fichiers : `src/scenes/salle.ts`, `src/scenes/glsl.ts`.
- [ ] Une ouverture éteinte n'est plus dessinée ; la prochaine palpite
- [ ] Au-delà de 31, les étoiles du cadre s'allument une à une ; vérifié à 0, 1, 14, 31, 45 et 80

### 8. Vérifications
- [ ] Parcours : cinq onglets, favori ajouté et retrouvé, retour au bon écran, rubrique finie, v2 de la version en ligne
- [ ] Mise à jour sur place depuis la version en ligne ; hors ligne, images des lieux comprises
- [ ] Captures aux deux tailles, texte agrandi, encoche, sans 3D, animations réduites
- [ ] Chaîne de relecture, CI locale, contrôles GitHub, version en ligne

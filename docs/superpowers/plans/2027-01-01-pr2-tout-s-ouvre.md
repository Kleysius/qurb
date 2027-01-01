# PR 2. Tout s'ouvre : plan

> Exécution : directement dans la session, tâche par tâche (superpowers:executing-plans). Une case se coche quand c'est vérifié.

**But** : toutes les leçons s'ouvrent, dans n'importe quel ordre, plusieurs à la fois, sans jour ni version courte, et rien de ce qui est déjà sur le téléphone n'est perdu.

**Conception** : `docs/superpowers/specs/2027-01-01-qurb-nouvelle-formule.md` (sections 2, 4, 7) et la feuille de route, PR 2.

**Approche** : l'état passe en version 2, converti à la lecture par une fonction pure ; l'original est gardé à côté à la première écriture. Une seule fonction, `conseil`, dit quoi proposer, à l'accueil comme en fin de leçon.

## Règles

- Aucune donnée v1 valide ne doit être refusée ni réduite. Aucune donnée abîmée n'est corrigée en silence.
- Aucun texte source modifié. Chaque phrase rédigée reste reliée à un texte.
- Ni jour, ni retard, ni absence, ni total à l'écran.
- Hors de cette PR : cinq onglets, rubriques, favoris, façade d'arches, arche sans étoiles éteintes (PR 3).

## Ce qui risque de lui arriver, et le test qui le garde

1. Il ouvre la nouvelle version avec ses vraies données : `tests/etats-v1.json`, écrit par la version en ligne elle-même, s'ouvre sans perte.
2. Il restaure un ancien fichier, protégé ou non : même fixture.
3. Une fenêtre restée sur l'ancienne version lit des données v2 : elle dit « version plus récente », n'efface rien.
4. Il finit une leçon dans une fenêtre alors qu'une autre l'avance encore : la leçon finie ne redevient pas « en cours ».
5. Il manque toujours la même question, ou la passe toujours : les autres sont posées quand même.

## Données (`src/coeur/etat.ts`)

```ts
interface LeconFaite { fait: JourISO; contenu: number; courte?: true }   // courte : terminée en version courte, ses questions n'ont pas été vues
interface EnCours { etape: number; vu: JourISO; fautes?: number[] }      // étape 1 à 5 ; 5 : les questions manquées reviennent
interface Rappel extends Revision { manques?: number }                    // manquées d'affilée
interface Etat { version: 2; lecons; enCours: Record<string, EnCours>; derniere?: number
  prieres; revisions; rappels: Record<string, Rappel>; rappelLe?: JourISO; reglages; accueilVu; seancesSauvees }
```

Conversion : `jours` devient `lecons` avec sa date ; `courte` n'est gardé que s'il est vrai ; `enCours` devient une entrée si l'étape dépasse 0 et si la leçon n'est pas déjà finie ; un rappel au palier 0 a été manqué une fois. Numéros acceptés : 1 à 9999.

## Tâches

### 1. État, conversion, sauvegarde
Fichiers : `src/coeur/etat.ts`, `stockage.ts`, `tests/conversion.test.ts`, `tests/etats-v1.json`.
- [ ] Tests : chaque état de la fixture s'ouvre ; dates, prières, révisions et réglages identiques ; fichiers avec et sans mot de passe ; v1 abîmée refusée ; v2 relue à l'identique ; version 3 refusée
- [ ] `verifier(d: unknown): Etat` accepte 1 et 2 ; l'original est gardé sous `etat-v1` à la première écriture

### 2. Progression et rappels
Fichiers : `src/coeur/progression.ts`, `rappel.ts`, leurs tests.
- [ ] `conseil(e, total): { lecon: number; reprise: boolean } | null` : la leçon commencée la plus récente, sinon la première non faite à partir de `derniere`, puis depuis le début ; `null` quand tout est fait
- [ ] `avancer(e, n, auj, { etape?, fautes? })` crée ou complète une entrée, sans effet sur une leçon finie ; `terminer(e, n, auj, contenu)` garde la première date et efface l'entrée
- [ ] `rappelDu` : une question par journée au plus ; manquée une fois, elle passe devant ; manquée deux fois de suite ou passée, elle reprend sa place par date. `passerRappel(e, n, auj)`

### 3. Leçons
Fichiers : `contenu/lecons.ts` (ex `jours.ts`), `types.ts`, `ablutions.ts`, `tests/contenu.test.ts`.
- [ ] Test : aucune phrase ne dit « jour 12 », « demain », « cette semaine », « aujourd'hui »
- [ ] Phrases reprises dans 1 à 5, 7, 8, 10, 13, et l'avertissement des ablutions
- [ ] `avant?: number` : 6 renvoie à 4, 13 renvoie à 9, en une ligne, seulement si l'autre n'est pas faite
- [ ] 14 : leçon complète (80 à 150 mots) et pratique `moment`, trois temps au calme ; le type `halte` disparaît

### 4. Écran de leçon
Fichier : `src/ecrans/Seance.tsx`.
- [ ] Questions manquées gardées dans `fautes`, retrouvées après fermeture ; la reprise elle-même se reprend
- [ ] Question de révision à partir de sept leçons terminées, avec « Passer cette question »
- [ ] Fin : la suivante proposée à côté de « M'arrêter là » ; animation brève dès la deuxième leçon de la journée et pour une relecture

### 5. Accueil, Moi, bienvenue, descriptions
- [ ] Accueil : la leçon conseillée, un lien vers « Toutes les leçons », la liste avec Ouvrir, Reprendre ou Relire
- [ ] Moi : leçons terminées, une seule arche ; étapes de 365 jours retirées
- [ ] Bienvenue, `index.html`, manifeste, README, PRODUCT.md

### 6. Vérifications
- [ ] Contour doré en passant des ablutions à « Une rak'a » au toucher, sur les deux moteurs
- [ ] Mise à jour sur place : ancienne version servie, utilisée, puis remplacée par la nouvelle à la même adresse
- [ ] Parcours automatiques android puis iphone, chaîne de relecture, contrôle des phrases par un agent distinct

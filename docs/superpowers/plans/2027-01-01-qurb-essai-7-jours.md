# Qurb, essai de 7 jours : plan de construction

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** une application installable par un lien, hors ligne, avec 7 séances complètes, une raka'a en 3D, 3 sourates à mémoriser, la Kaaba en 3D, la progression et sa sauvegarde.

**Architecture:** trois blocs séparés. `sources/` contient les textes téléchargés, jamais modifiés. `contenu/` contient les leçons, qui ne font que désigner ces textes. `src/` est l'application, dont la logique (`coeur/`) est faite de fonctions pures testées sans navigateur. Les scènes 3D reprennent `maquette/scene.js`.

**Tech Stack:** Vite 8, React 19, TypeScript 7, vite-plugin-pwa 2, Vitest 5, fake-indexeddb, Playwright (moteurs WebKit et Chromium). Node 24 exécute les scripts `.ts` directement.

**Spec:** `docs/superpowers/specs/2027-01-01-qurb-design.md`. Référence visuelle : `maquette/`.

**Exécution :** native, dans la session, comme demandé (« je planifie et construis »).

## Global Constraints

- Base du site : `/qurb/`. Navigation par fragment (`#/priere`).
- Aucun horaire, rappel, notification, localisation, compte, traceur.
- Réseau autorisé à l'exécution : l'origine du site et `https://everyayah.com`.
- Hadiths : six recueils, degré authentique ou bon selon HadeethEnc. Traductions QuranEnc `french_rashid` et `french_mokhtasar`, sans modification, version affichée.
- Leçon : 80 à 150 mots, signalée comme rédigée par IA. Deux questions par jour. Tutoiement. Pas de tiret cadratin ni d'emoji dans les textes de Qurb.
- Aucune donnée sur l'utilisateur dans le dépôt.
- Quatre onglets : Aujourd'hui, Prière, Coran, Moi. Explorer n'apparaît pas au lot 0.
- Toute scène 3D a un repli fixe, s'arrête hors écran, et une seule tourne à la fois.

## Review Focus

1. Horloge du téléphone réglée dans le futur puis corrigée : il n'est pas bloqué pendant des mois (tâche 2).
2. Séance commencée à 23 h 55 et finie à 0 h 05 : elle compte pour le jour du début (tâche 2).
3. Application installée et onglet ouverts ensemble : aucun n'efface la progression de l'autre (tâche 3).
4. Fichier de sauvegarde tronqué, étranger ou d'une version future : refus clair, données intactes (tâche 3).
5. iOS ferme l'application au milieu d'une séance : elle reprend à la même étape (tâches 2 et 6).

## Les sept jours

| Jour | Titre | Source | Pratique |
|---|---|---|---|
| 1 | Il est tout proche | Coran 2:186 | Al-Ikhlas 1 |
| 2 | L'intention d'abord | HadeethEnc 66511 | Prière : takbîr, récitation |
| 3 | Ce que tu récites déjà | HadeethEnc 10112 | Al-Fatiha 1 à 7 |
| 4 | Un pas vers Lui | HadeethEnc 6461 | Al-Ikhlas 2 à 4 |
| 5 | Le plus près du sol | HadeethEnc 5382 | Prière : inclinaison à prosternation |
| 6 | Toujours revenir | Coran 39:53 | Révision d'Al-Ikhlas |
| 7 | Cinq piliers | HadeethEnc 65000 | Prière : la raka'a entière ; Kaaba en 3D |

Prière : gestes d'après 10902 et 10901, paroles d'après 3095, 3105, 3727, 65104.

---

### Task 1: Socle et sources

**Files:** `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `scripts/sources.ts`, `sources/{coran,hadiths,empreintes}.json`, `tests/sources.test.ts`

**Produces:** `coran.json: { versions, sourates: Record<"1"|"112"|"113"|"2"|"39", Verset[]> }`, `Verset = { s:number; v:number; ar:string; fr:string; notes:string; explication:string }` ; `hadiths.json: Record<id, { id, titre, ar, fr, attribution, degre, explication }>` ; `empreintes.json: Record<"coran:112:1"|"hadith:5382", sha256>`.

- [ ] Test : chaque texte a la même empreinte que le manifeste ; chaque hadith passe `recueilAdmis(attribution) && degreAdmis(degre)` ; `recueilAdmis("Rapporté par Ibn Khuzaymah")` est faux ; les textes arabes contiennent des lettres arabes.
- [ ] `node scripts/sources.ts` télécharge et écrit ; `node scripts/sources.ts --verifier` retélécharge et sort en erreur à la moindre différence.
- [ ] `npm test` passe. Commit.

### Task 2: Cœur : progression et révision

**Files:** `src/coeur/{dates,etat,progression,revision}.ts`, `tests/coeur.test.ts`

**Produces:**
```ts
type JourISO = string // "2027-01-31", heure locale
interface Etat { version:1; jours:Record<string,{fait:JourISO;courte:boolean;contenu:number}>; enCours:null|{jour:number;etape:number;debut:JourISO}; prieres:Record<JourISO,boolean[]>; revisions:Record<string,{palier:number;prochaine:JourISO}>; reglages:{theme:'auto'|'clair'|'sombre'; recitateur:'husary'|'alafasy'}; accueilVu:boolean; seancesSauvees:number }
etatInitial():Etat
situation(e:Etat, auj:JourISO, total:number): {type:'seance'|'demain'|'fini'; jour:number}
commencer(e,jour,auj):Etat ; avancer(e,etape):Etat ; terminer(e,jour,auj,contenu,courte?):Etat
repondreRevision(e,id,su:boolean,auj):Etat ; revisionsDues(e,auj):string[]
```
- [ ] Tests : jour 1 au départ ; « demain » après une séance faite aujourd'hui ; jour 2 le lendemain et aussi après 40 jours ; `fait` daté de plus d'un jour dans le futur n'empêche pas d'avancer ; `terminer` garde la date de `enCours.debut` ; refaire un jour ne change ni sa date ni le total ; paliers 1, 3, 7, 14, 30, 60 puis 60, retour à 1 après un oubli ; un jour passé le 31 janvier ou un 29 février reste juste.
- [ ] Code, tests, commit.

### Task 3: Stockage et sauvegarde

**Files:** `src/coeur/{stockage,sauvegarde}.ts`, `tests/stockage.test.ts`, `tests/sauvegarde.test.ts`

**Produces:** `lire():Promise<Etat>` ; `modifier(f:(e:Etat)=>Etat):Promise<Etat>` (lecture et écriture dans une seule transaction) ; `exporter(e,motDePasse?):Promise<string>` ; `importer(texte,motDePasse?):Promise<Etat>` lève `ErreurSauvegarde` avec `code: 'illisible'|'motdepasse'|'version'`. Chiffrement WebCrypto : PBKDF2 SHA-256 600 000 tours, AES-GCM 256.

- [ ] Tests : deux `modifier` lancés ensemble sont tous deux gardés ; aller-retour avec et sans mot de passe ; mauvais mot de passe ; texte tronqué ; JSON étranger ; `version: 2` ; champ du mauvais type refusé ; sans IndexedDB, l'état vit en mémoire et `stockageDurable()` rend faux.
- [ ] Code, tests, commit.

### Task 4: Contenu des 7 jours

**Files:** `contenu/{types,jours,priere,phonetique,index}.ts`, `tests/contenu.test.ts`, `tests/translitterations.json`

**Produces:** `Jour = { n, titre, version, lecon:{texte:string; appui:Ref}[], source:Ref, pratique:Pratique, questions:[Question,Question], action:string }`, `Ref = {coran:[s,v]} | {hadith:string}`, `Question = {q, choix:string[], bonne:number, correction:string, source:Ref}`, `Position = {nom, figure, geste, appuiGeste:Ref, paroles:{ar,phon,fr,source:Ref}[], note?}`.

- [ ] Tests, sur chaque jour : référence existante ; 80 à 150 mots ; aucun guillemet français et aucune formule « le Prophète a dit » dans la leçon ; une seule bonne réponse, correction et source présentes ; pas de tiret cadratin ; source principale jamais répétée ; paroles arabes présentes lettre pour lettre (voyelles mises à part) dans leur source ; phonétique des trois sourates égale, après normalisation, à la translittération publiée.
- [ ] Rédaction, tests, commit.
- [ ] Relecture bloquante par un agent distinct : chaque phrase est-elle dite par la source reliée ? Phrase contestée : supprimée.

### Task 5: Scènes 3D

**Files:** `src/scenes/{moteur,salle,figure,kaaba}.ts`, `src/scenes/Scene.tsx`

**Produces:** `salle(canvas)`, `figure(canvas)`, `kaaba(canvas)` rendent `null` sans WebGL2, sinon `{jouer,arreter,detruire,...}`.

- [ ] Porter `maquette/scene.js` sans changement de rendu, avec libération du contexte à la fermeture et reprise après perte de contexte.
- [ ] Kaaba : cube drapé de noir, bandeau et porte dorés, Pierre noire sertie d'argent à l'angle, sol de marbre clair, jour et nuit, rotation au doigt. Aucun personnage.
- [ ] Mesurer le temps par image des trois scènes à 430 × 932, densité 3 ; cible 30 images par seconde sur ce PC sans carte graphique dédiée. Commit.

### Task 6: Écrans

**Files:** `src/{main,App}.tsx`, `src/style.css`, `src/ui/{ornements,Enluminure,Source}.tsx`, `src/ecrans/{Bienvenue,Aujourdhui,Seance,Priere,Coran,Moi}.tsx`, `src/coeur/audio.ts`

- [ ] Reprendre la maquette écran par écran. Séance : leçon, source, pratique, deux questions, action. Bouton « Séance courte » : source puis action.
- [ ] Séance reprise à l'étape enregistrée. Bouton retour du téléphone : ferme la séance.
- [ ] Source : texte complet, référence, degré, version, explication d'origine, « Signaler une erreur » copie la référence.
- [ ] Audio : lecture directe au premier appui, copie en cache ensuite, message discret sans réseau.
- [ ] Moi : arches, sauvegarde par partage ou téléchargement, restauration, thème, récitateur, à propos des contenus.
- [ ] Commit.

### Task 7: Installation, parcours complets et mise en ligne

**Files:** `public/` (icônes), `vite.config.ts`, `e2e/parcours.spec.ts`, `.github/workflows/pages.yml`

- [ ] Parcours sur WebKit et Chromium : première ouverture, séance entière, retour le lendemain (horloge simulée), fermeture en pleine séance, sauvegarde puis restauration, rechargement hors ligne, 375 px sans débordement.
- [ ] Mise à jour proposée, jamais pendant une séance.
- [ ] Le déploiement ne part que si `npm test` passe. Relecture `code-reviewer` avant la première mise en ligne, qui attend que le dépôt soit public.

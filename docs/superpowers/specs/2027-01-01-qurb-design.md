# Qurb : conception

> **Mis à jour le 1er janvier 2027.** Le parcours de 365 jours est abandonné. Là où ce document en dépend, c'est `docs/superpowers/specs/2027-01-01-qurb-nouvelle-formule.md` qui fait foi, et l'avancement est dans `docs/superpowers/plans/2027-01-01-feuille-de-route.md`.

Statut : validée le 1er janvier 2027. Cahier des charges d'origine conservé hors du dépôt, car il contient des éléments personnels ; en cas d'écart, cette conception prime. Les choix de sauvegarde locale, de silhouettes sans visage et de rubriques prioritaires ont été confirmés.

## 1. Intention

Accompagner un adulte francophone débutant pendant 365 journées pour comprendre l'islam, mieux prier et mémoriser le Coran, à raison de 10 minutes quand il en a envie. Réussite à trois mois : il revient de lui-même, prie avec plus d'assurance et connaît de nouvelles sourates.

## 2. Périmètre

**Objectifs**
- Un lien, installable sur iPhone et Android, utilisable hors ligne.
- Une journée guidée courte, puis des rubriques à explorer librement.
- Chaque contenu religieux mène à sa source exacte.

**Hors périmètre, sur demande de l'utilisateur** : horaires de prière, compte à rebours, rappels, alarmes, notifications. Par conséquence, pas de Qibla ni d'heures de Suhoor et d'Iftar, donc aucune localisation.

**Hors périmètre** : chatbot ou professeur IA, réseau social, classement, publicité, vente.

**Échecs à éviter** : une citation fausse ; une interface scolaire ; une culpabilisation ; une progression perdue ; un bouton qui ne fait rien.

## 3. Approches

| Approche | Pour | Contre |
|---|---|---|
| **A. PWA statique (retenue)** | Un lien, iOS et Android, gratuite, hors ligne, mises à jour immédiates | Installation manuelle sur iPhone, stockage propre à l'appareil |
| B. Application native Expo | Intégration plus profonde | Compte Apple payant et store, pas de simple lien |
| C. PWA et serveur (comptes) | Synchronisation entre appareils | Service à maintenir, données religieuses intimes en ligne, inutile pour un seul téléphone |

Contenu : trois voies ont été considérées. Une anthologie de textes seuls (sûre mais peu pédagogique), des leçons longues écrites par IA (riches mais invérifiables sans relecteur), et **des leçons courtes autour d'un texte source intact (retenue)**.

Le choix technique a été délégué. L'architecture C reste possible plus tard sans refonte, grâce au format de sauvegarde versionné.

## 4. Expérience

### Navigation : cinq onglets
1. **Aujourd'hui** : la séance du jour, un seul bouton principal.
2. **Prière** : apprendre, pas à pas, et suivi libre des cinq prières.
3. **Coran** : lire, écouter, mémoriser.
4. **Explorer** : toutes les autres rubriques. L'onglet n'apparaît qu'avec sa première rubrique livrée ; les suivantes sont annoncées comme à venir.
5. **Moi** : progression, journal, sauvegarde, réglages.

### La journée (10 minutes)
1. Une leçon de 80 à 150 mots (2 min).
2. Un verset ou un hadith, texte intact (2 min).
3. **Une pratique** (4 min), en alternance : un geste ou une parole de la prière, un verset à mémoriser, une révision due.
4. Deux questions avec correction expliquée et source (2 min).

La séance se termine par une action concrète à vivre dans la journée. Apprendre à prier et mémoriser font donc partie des 10 minutes.

Facultatif, sous « Aller plus loin » : invocation de la semaine, pratique de la Sunna, exercice intérieur.

### Rythme
- Le jour 1 démarre à la première ouverture. Le jour suivant s'ouvre à la fin du précédent, au plus tôt le lendemain. Un jour passé reste toujours consultable.
- Une absence ne crée ni retard ni message. L'application reprend où il en était et propose une révision de 2 minutes après 7 jours d'absence.
- Un jour fatigué : la séance peut se limiter au texte source et à l'action, et compte comme faite.

### Première ouverture
Dans Safari ou Chrome, l'application explique d'abord comment l'ajouter à l'écran d'accueil, car la progression de Safari et celle de l'application installée sont séparées. Il peut continuer sans installer. Puis trois écrans : bienvenue, limites du contenu (pas de relecteur religieux), thème. Aucun compte, aucun prénom exigé.

### Parcours en 12 étapes (365 jours : cinq étapes de 31, sept de 30)

Provisoire : l'ordre et les thèmes sont fixés après un comptage des textes disponibles par étape, une fois le filtre de la section 5 appliqué. Une étape sans assez de sources est fusionnée ou remplacée, jamais complétée de mémoire. La biographie est déjà identifiée comme pauvre en sources.
1. Revenir : intention, foi, Al-Fatiha, prière de base.
2. Se purifier et prier avec soin.
3. Vivre avec le Coran.
4. Le Prophète ﷺ : sa vie, d'après le Coran et les hadiths disponibles.
5. Son exemple : son caractère et ses habitudes.
6. Les prophètes du Coran.
7. Le cœur : patience, gratitude, confiance, sincérité.
8. Le caractère : parents, pardon, colère, justice.
9. Jeûne, aumône, pèlerinage.
10. Invocations et dhikr.
11. La vie quotidienne : halal, famille, travail, argent.
12. Rassembler et continuer.

### Prière
Conditions, woudou, puis prière de 2, 3 et 4 raka'at, pas à pas : posture, paroles (arabe, phonétique, traduction), audio quand il existe, source. L'application montre une seule façon de prier, sourcée par des hadiths, présentée comme « une façon reconnue parmi d'autres ». Les points où les écoles diffèrent sont signalés sur place. Les paroles hors Coran n'ont pas d'audio tant qu'aucune source utilisable n'est trouvée, et l'application le dit. Illustrations : une figure 3D sans visage, qui passe d'une position à l'autre et que l'on peut regarder sous plusieurs angles. Suivi des cinq prières par simple appui, sans score.

### Coran
Lecture des 114 sourates, traduction et explication abrégée par verset, audio verset par verset (Alafasy, Husary). Mémorisation : Al-Fatiha, Al-Ikhlas, Al-Falaq, An-Nas, Al-Kawthar, Al-Asr, Al-Kafirun, Al-Ma'un, Ayat al-Kursi, puis plus long. Étapes : écouter, répéter, masquer progressivement, réciter, s'auto-évaluer. Révision espacée à intervalles de 1, 3, 7, 14, 30 puis 60 jours, avec retour au début de l'échelle en cas d'oubli. Les révisions dues sont proposées, jamais notifiées.

### Ramadan (attendu vers le 8 février 2027)
L'utilisateur déclare le premier et le dernier jour. L'onglet Aujourd'hui propose alors 30 séances courtes qui suivent la date du mois : un texte source et une pratique, avec peu de commentaire. Une séance manquée reste disponible, sans rappel. Elles éclairent une arche Ramadan à part, en plus des 365. Le parcours est en pause par défaut, mais il peut le continuer. Le mode est réutilisable en 2028.

Contenu : règles, exemptions, ce qui annule le jeûne, Tarawih, suivi du Coran en lecture française, en écoute ou en arabe (juz, pages, sourates), avec un objectif libre et l'intégrale en option, dix dernières nuits, Laylat al-Qadr, I'tikaf. La date dépend des annonces. L'application indique clairement qu'elle ne donne pas les heures de jeûne.

### Ton
Tutoiement, phrases courtes, chaleureux et sobre. Jamais « tu as manqué », jamais de score de piété.

## 5. Fiabilité religieuse

**Règle centrale** : trois objets distincts, dans les données comme à l'écran.
- **Source** : texte complet, intact, avec référence, degré et version.
- **Extrait** : passage continu d'une source, par exemple une invocation dans un hadith. Le programme vérifie qu'il y figure mot pour mot, et le texte complet s'ouvre d'un appui.
- **Commentaire de Qurb** : rédigé par IA, signalé comme tel. La phonétique en fait partie.

**Sources**

| Usage | Source | Conditions |
|---|---|---|
| Arabe et traduction | QuranEnc, Rachid Maach v1.0.6 | Sans modification, source et version citées |
| Explication abrégée | QuranEnc, Mokhtasar v1.0.0 | Identiques |
| Hadiths | HadeethEnc, français | Identiques, conservation hors ligne permise |
| Audio du Coran | everyayah.com | Aucune condition publiée : pas de copie dans le dépôt, source citée, lecteur remplaçable. Gardé sur le téléphone après écoute si le navigateur le permet |
| Règles de la prière et du jeûne | À choisir au lot 0 | Référence en français, consultable, aux droits clairs |

**Règles pratiques** : une source de droit musulman est choisie et vérifiée avant d'écrire Prière et Ramadan. À défaut, l'application montre seulement ce que disent le Coran et les hadiths, sans attribuer de statut, et renvoie à un imam.

**Filtre des hadiths** : seules les entrées attribuées à l'un des six recueils demandés (Al-Bukhari, Muslim, Abu Dawud, At-Tirmidhi, An-Nasa'i, Ibn Majah) et jugées authentiques ou bonnes par HadeethEnc. Tout autre degré est exclu.

**Commentaires rédigés par IA** : courts, signalés comme tels, chaque affirmation religieuse étant reliée au passage précis qui la soutient. Les questions et corrections suivent la même règle. Ils ne citent jamais un verset ou un hadith de mémoire. Ils n'émettent pas d'avis juridique.

**Écoles juridiques** : la base commune est enseignée. Une divergence n'est détaillée que si une référence vérifiable a été consultée et citée. Sinon l'application dit seulement que les écoles diffèrent et renvoie à un imam. Le statut d'une pratique (obligation, recommandation, usage culturel) n'est affiché que si la source de droit le dit ; sinon : « les avis diffèrent ».

**Phonétique** : limitée à une liste fermée, les 9 textes à mémoriser et les paroles de la prière, chacun comparé à une translittération publiée. Pas de phonétique automatique ailleurs tant que sa fiabilité n'est pas démontrée. Présentée comme une aide ; l'audio fait foi quand il existe.

**Contrôles automatiques avant chaque publication** (un échec bloque la mise en ligne)
- Chaque référence existe dans les sources téléchargées.
- Les textes sources sont identiques à l'original (empreinte).
- Chaque hadith respecte le filtre.
- Aucune leçon sans référence ; aucun passage entre guillemets attribué au Coran ou au Prophète dans un commentaire.
- Chaque question a une seule bonne réponse, une correction et une source.
- Aucune formule d'attribution (« le Prophète a dit ») sans source reliée.
- Un texte principal ne revient que s'il est déclaré « révision » ou « approfondissement ».

Puis une seconde relecture par un agent distinct vérifie que la source dit bien ce que le commentaire en tire. Ce contrôle est bloquant : une phrase contestée est supprimée, et si la leçon ne tient plus, le texte source est publié seul avec son explication d'origine. Ce n'est pas une relecture savante, et l'application le dit. Un bouton « Signaler une erreur » copie la référence du contenu pour l'envoyer.

## 6. Données personnelles

- Tout reste sur le téléphone. Aucun traceur. Seules sorties réseau : chargement de l'application et audio.
- Stockage persistant demandé au système.
- Sauvegarde par fichier exporté et importé, versionné, chiffrable par mot de passe. Proposée toutes les 7 séances, en un appui, sans fenêtre bloquante. L'application prévient qu'un mot de passe oublié rend la sauvegarde illisible.
- L'adresse `kleysius.github.io/qurb` est définitive : la changer ferait perdre la progression.
- Le dépôt est public : aucune donnée sur l'utilisateur n'y figure.

## 7. Technique

- Vite, React, TypeScript, service worker, IndexedDB. Navigation par fragment d'URL, compatible avec GitHub Pages.
- Trois blocs indépendants : **sources** (téléchargées par script, versionnées), **contenu** (fichiers de journées validés par schéma), **application**.
- Identifiants stables (`jour-001`) et version de contenu : une correction ne modifie jamais la progression. Une journée déjà lue puis corrigée porte la mention « corrigé depuis ta lecture ».
- Coran et hadiths chargés par morceaux, puis gardés hors ligne.
- Une nouvelle version est proposée, jamais imposée pendant une séance.
- Calendrier hégirien Umm al-Qura du navigateur, avec correction manuelle de plus ou moins 2 jours.
- Polices hébergées avec l'application.
- Tests : unités (progression, révision espacée, phonétique, sauvegarde, calendrier), contenu (section 5), parcours complets sur moteur Safari et Chrome. Essai final sur l'iPhone réel.

**Cas d'erreur** : audio indisponible, message discret et reste de la séance utilisable ; sauvegarde illisible, refus sans toucher aux données existantes ; stockage refusé, avertissement clair.

## 8. Direction visuelle

Monde imposé par le cahier des charges : architecture islamique contemporaine, lumière dorée, émeraude, sable, noir profond.

**Idée directrice : la lumière à travers le moucharabieh.** L'année est un panneau ajouré de 365 ouvertures, réparti en 12 arches de 30 étoiles et une clef de voûte en rosace (31e jour, ou fin d'étape quand elle compte 30 jours). Chaque journée terminée laisse passer la lumière dorée. Une journée manquée n'apparaît jamais comme un trou : seule compte la lumière déjà entrée. Le motif n'est pas un décor, c'est la progression.

- Clair : mur de sable et blanc cassé, encre vert très sombre. Sombre : noir profond, lumière dorée.
- L'émeraude porte l'action et la séance du jour. Le doré est réservé à la lumière acquise.
- Arabe grand et aéré. Aucun cliché : ni croissant, ni lanterne, ni mosquée en silhouette.
- **La salle** : l'accueil est une salle en 3D calculée en temps réel (WebGL 2). La lumière traverse les étoiles acquises, forme des faisceaux et se pose sur le marbre. Plus il avance, plus la salle est claire.
- **Moment fort** : en fin de séance, la caméra part de l'étoile du jour, qui s'ouvre, puis recule jusqu'à la salle entière.
- **Matières** : pierre de sable, zellige émeraude, filets dorés, marbre poli. Cadres enluminés pour le texte coranique. Chaque rubrique d'Explorer est une porte avec sa propre géométrie.
- **Lieux saints en 3D** : la Kaaba d'abord, avec la Pierre noire à son angle, que l'on regarde en tournant autour. Puis, avec les étapes suivantes, la mosquée du Prophète à Médine et le Dôme du Rocher. Chaque lieu accompagne une leçon qui en parle, sans personnage ni récompense à débloquer. Ce qui est représenté est une évocation, pas un relevé exact, et l'application le dit.
- **Lune** : phase réelle du jour, calculée, dans l'écran Ramadan.
- **Fluidité** : 30 images par seconde, finesse réduite automatiquement si l'appareil peine, rendu arrêté hors écran. Sans WebGL 2 ou avec les animations réduites, une version fixe reste complète.
- Référence visuelle : `maquette/`.

## 9. Livraison

| Lot | Fonctions | Journées |
|---|---|---|
| **0, essai** | Installation, Aujourd'hui, une raka'a pas à pas, 3 sourates, la Kaaba en 3D, progression, sauvegarde | 1 à 7 |
| **1** | Prière complète et woudou, Coran entier avec audio, 9 textes à mémoriser, révision espacée | 8 à 30 |
| **2, avant le 8 février 2027** | Mode Ramadan | 31 à 45 |
| **3** | Explorer : invocations, prophètes, pas du Prophète, purification, jeûnes et calendrier ; journal et bilans | en continu |
| **4** | Arabe, spiritualité, examens, badges, certificats symboliques, statistiques | en continu jusqu'à 365 |

**Essai d'abord.** Le lot 0 est validé par l'utilisateur final sur son téléphone avant d'écrire la suite : ton, durée, clarté.

**Avance du contenu.** Calculée sur le rythme maximal d'une journée par jour depuis la mise en ligne, avec 14 jours de marge. Si la dernière journée disponible est atteinte, l'application le dit et propose des révisions.

**Si le temps manque avant Ramadan**, on retarde d'abord les jours 31 à 45, puis les textes longs à mémoriser. Le minimum du mode Ramadan : règles et exemptions, suivi du Coran, dix dernières nuits.

Les badges récompensent l'usage de l'application (une étape terminée, une sourate apprise), jamais la piété. Les lots 3 et 4 auront chacun leur propre conception détaillée.

Les questions ouvertes des examens sont auto-évaluées face à une réponse modèle, puisqu'aucune IA ne corrige.

## 10. Laissé au constructeur

Bibliothèques précises et versions, découpage des composants, format interne des fichiers, détails d'animation, découpage des lots en tâches.

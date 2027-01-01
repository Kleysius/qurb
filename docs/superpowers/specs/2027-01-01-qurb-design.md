# Qurb : conception

Statut : proposition, à valider. Les points marqués [défaut] attendent une réponse de l'utilisateur final et peuvent changer.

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
4. **Explorer** : toutes les autres rubriques ; celles non livrées sont dans une liste « À venir », non cliquable.
5. **Moi** : progression, journal, sauvegarde, réglages.

### La journée (10 minutes)
1. Une leçon de 80 à 150 mots.
2. Un verset ou un hadith, texte intact, avec phonétique pour tout passage à réciter.
3. Une action concrète, réalisable dans la journée.
4. Trois questions avec correction expliquée et lien vers la source.

Facultatif, sous « Aller plus loin » : invocation de la semaine, pratique de la Sunna, exercice intérieur. Les neuf éléments du cahier des charges existent donc, mais quatre seulement composent la séance.

### Rythme
- Le jour 1 démarre à la première ouverture. Le jour suivant s'ouvre à la fin du précédent, au plus tôt le lendemain. Un jour passé reste toujours consultable.
- Une absence ne crée ni retard ni message. L'application reprend où il en était et propose une révision de 2 minutes après 7 jours d'absence.
- Un jour fatigué : la séance peut se limiter au texte source et à l'action, et compte comme faite.

### Première ouverture
Dans Safari ou Chrome, l'application explique d'abord comment l'ajouter à l'écran d'accueil, car la progression de Safari et celle de l'application installée sont séparées. Il peut continuer sans installer. Puis trois écrans : bienvenue, limites du contenu (pas de relecteur religieux), thème. Aucun compte, aucun prénom exigé.

### Parcours en 12 étapes (365 jours : cinq étapes de 31, sept de 30)
1. Revenir : intention, foi, Al-Fatiha, prière de base.
2. Se purifier et prier avec soin.
3. Vivre avec le Coran.
4. Le Prophète à La Mecque.
5. Le Prophète à Médine.
6. Les prophètes du Coran.
7. Le cœur : patience, gratitude, confiance, sincérité.
8. Le caractère : parents, pardon, colère, justice.
9. Jeûne, aumône, pèlerinage.
10. Invocations et dhikr.
11. La vie quotidienne : halal, famille, travail, argent.
12. Rassembler et continuer.

### Prière
Conditions, woudou, puis prière de 2, 3 et 4 raka'at, pas à pas : posture, paroles (arabe, phonétique, traduction), audio quand il existe, source. Mode « pratique » plein écran à faire défiler. Illustrations : silhouettes sans visage [défaut]. Suivi des cinq prières par simple appui, sans score.

### Coran
Lecture des 114 sourates, traduction et explication abrégée par verset, audio verset par verset (Alafasy, Husary). Mémorisation : Al-Fatiha, Al-Ikhlas, Al-Falaq, An-Nas, Al-Kawthar, Al-Asr, Al-Kafirun, Al-Ma'un, Ayat al-Kursi, puis plus long. Étapes : écouter, répéter, masquer progressivement, réciter, s'auto-évaluer. Révision espacée à intervalles de 1, 3, 7, 14, 30 puis 60 jours, avec retour au début de l'échelle en cas d'oubli. Les révisions dues sont proposées, jamais notifiées.

### Ramadan (attendu vers le 8 février 2027)
Quand le mois commence, l'onglet Aujourd'hui passe en mode Ramadan : une séance dédiée de 10 minutes remplace celle du parcours, qui reprend ensuite au même jour. Contenu : règles, exemptions, ce qui annule le jeûne, Tarawih, suivi de lecture du Coran (juz, pages, sourates), dix dernières nuits, Laylat al-Qadr, I'tikaf. L'utilisateur confirme lui-même le premier jour, car la date dépend des annonces. L'application indique clairement qu'elle ne donne pas les heures de jeûne.

### Ton
Tutoiement, phrases courtes, chaleureux et sobre. Jamais « tu as manqué », jamais de score de piété.

## 5. Fiabilité religieuse

**Règle centrale** : le texte source et le commentaire de Qurb sont deux objets distincts, dans les données comme à l'écran. La source est affichée intacte avec référence, degré et version.

**Sources**

| Usage | Source | Conditions |
|---|---|---|
| Arabe et traduction | QuranEnc, Rachid Maach v1.0.6 | Sans modification, source et version citées |
| Explication abrégée | QuranEnc, Mokhtasar v1.0.0 | Identiques |
| Hadiths | HadeethEnc, français | Identiques, conservation hors ligne permise |
| Audio | everyayah.com, lu en direct | Aucune condition publiée : pas de copie dans le dépôt, source citée, lecteur remplaçable |

**Filtre des hadiths** : seules les entrées attribuées à l'un des six recueils nommés par le cahier des charges et jugées authentiques ou bonnes par HadeethEnc. Tout autre degré est exclu.

**Commentaires rédigés par IA** : courts, signalés comme tels, chacun rattaché à au moins une référence. Ils ne citent jamais un verset ou un hadith de mémoire. Ils n'émettent pas d'avis juridique.

**Écoles juridiques** : la base commune est enseignée. Une divergence n'est détaillée que si une référence vérifiable a été consultée et citée. Sinon l'application dit seulement que les écoles diffèrent et renvoie à un imam. Chaque pratique porte un statut : obligation, recommandation, ou usage culturel.

**Phonétique** : produite par un programme à partir de l'arabe entièrement vocalisé, avec corrections manuelles pour les textes à mémoriser. Présentée comme une aide approximative ; l'audio fait foi.

**Contrôles automatiques avant chaque publication** (un échec bloque la mise en ligne)
- Chaque référence existe dans les sources téléchargées.
- Les textes sources sont identiques à l'original (empreinte).
- Chaque hadith respecte le filtre.
- Aucune leçon sans référence ; aucun passage entre guillemets attribué au Coran ou au Prophète dans un commentaire.
- Chaque question a une seule bonne réponse, une correction et une source.
- Aucun texte source utilisé deux fois comme texte principal.

Puis une seconde relecture par un agent distinct vérifie que la source dit bien ce que le commentaire en tire. Ce n'est pas une relecture savante, et l'application le dit. Un bouton « Signaler une erreur » copie la référence du contenu pour l'envoyer.

## 6. Données personnelles

- Tout reste sur le téléphone [défaut]. Aucun traceur. Seules sorties réseau : chargement de l'application et audio.
- Stockage persistant demandé au système.
- Sauvegarde par fichier exporté et importé, versionné, chiffrable par mot de passe. Proposée tous les 30 jours d'usage dans l'onglet Moi, sans fenêtre bloquante.
- L'adresse `kleysius.github.io/qurb` est définitive : la changer ferait perdre la progression.
- Le dépôt est public : aucune donnée sur l'utilisateur n'y figure.

## 7. Technique

- Vite, React, TypeScript, service worker, IndexedDB. Navigation par fragment d'URL, compatible avec GitHub Pages.
- Trois blocs indépendants : **sources** (téléchargées par script, versionnées), **contenu** (fichiers de journées validés par schéma), **application**.
- Identifiants stables (`jour-001`) et version de contenu : une correction ne modifie jamais la progression.
- Coran et hadiths chargés par morceaux, puis gardés hors ligne.
- Une nouvelle version est proposée, jamais imposée pendant une séance.
- Calendrier hégirien Umm al-Qura du navigateur, avec correction manuelle de plus ou moins 2 jours.
- Polices hébergées avec l'application.
- Tests : unités (progression, révision espacée, phonétique, sauvegarde, calendrier), contenu (section 5), parcours complets sur moteur Safari et Chrome. Essai final sur l'iPhone réel.

**Cas d'erreur** : audio indisponible, message discret et reste de la séance utilisable ; sauvegarde illisible, refus sans toucher aux données existantes ; stockage refusé, avertissement clair.

## 8. Direction visuelle

Monde imposé par le cahier des charges : architecture islamique contemporaine, lumière dorée, émeraude, sable, noir profond.

**Idée directrice : la lumière à travers le moucharabieh.** L'année est un panneau ajouré de 365 ouvertures, réparti en 12 travées. Chaque journée terminée laisse passer la lumière dorée. Une journée manquée n'apparaît jamais comme un trou : seule compte la lumière déjà entrée. Le motif n'est pas un décor, c'est la progression.

- Clair : mur de sable et blanc cassé, encre vert très sombre. Sombre : noir profond, lumière dorée.
- L'émeraude porte l'action et la séance du jour. Le doré est réservé à la lumière acquise.
- Arabe grand et aéré. Aucun cliché : ni croissant, ni lanterne, ni mosquée en silhouette.
- Un seul moment animé : la lumière qui traverse l'ouverture du jour à la fin de la séance.

## 9. Livraison

| Lot | Contenu |
|---|---|
| **1** | Installation, Aujourd'hui, jours 1 à 30, Prière, lecture et audio du Coran, 9 textes à mémoriser, progression, sauvegarde |
| **2, avant le 8 février 2027** | Mode Ramadan complet, suivi de lecture, dix dernières nuits |
| **3** | Jours 31 à 120, invocations par situation, prophètes, pas du Prophète, purification, jeûnes et calendrier, journal et bilans |
| **4** | Jours 121 à 365, arabe, spiritualité, examens, badges, certificats symboliques, statistiques |

Ordre des rubriques du lot 1 [défaut] : parcours quotidien, prière, Coran. Le contenu est toujours publié en avance sur la progression. Si l'utilisateur atteint la dernière journée disponible, l'application le dit et propose des révisions.

Les questions ouvertes des examens sont auto-évaluées face à une réponse modèle, puisqu'aucune IA ne corrige.

## 10. Laissé au constructeur

Bibliothèques précises et versions, découpage des composants, format interne des fichiers, détails d'animation, découpage des lots en tâches.

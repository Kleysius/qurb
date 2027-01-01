# Qurb : feuille de route, PR par PR

Conception : `docs/superpowers/specs/2027-01-01-qurb-nouvelle-formule.md`. Ce fichier est la référence d'avancement : une case se coche seulement quand c'est vérifié. Chaque PR reçoit son plan détaillé au moment de la commencer, jamais avant, pour tenir compte de ce qu'on a appris.

## Comment on avance

1. Une PR à la fois, sur sa propre branche. Chacune laisse l'application complète et utilisable.
2. Claude construit, vérifie et ouvre la PR.
3. **Fusionner publie l'application.** L'utilisateur a autorisé le 1er janvier 2027 à fusionner directement quand toute la CI locale est verte (tests, compilation, navigateur iPhone et Android) et que la chaîne de relecture est passée. On attend aussi les contrôles de GitHub sur la PR : sa machine est plus lente et révèle des tests trop justes en temps. Au moindre doute sur les données du téléphone ou sur un texte religieux, on s'arrête et on lui demande.
4. Claude vérifie la version en ligne, coche la PR ici, et propose la suivante.

**Une PR est prête quand :**
- [ ] chaque texte religieux nouveau a été lu en entier et comparé à l'arabe par un agent distinct ;
- [ ] chaque phrase rédigée est reliée à un texte qui la soutient ;
- [ ] les tests passent, sur moteur iPhone et Android ;
- [ ] l'écran a été regardé à 360x757 et 430x932, en sombre et en clair, sans 3D, animations réduites, texte agrandi ;
- [ ] les données déjà sur le téléphone s'ouvrent toujours, et une ancienne sauvegarde se restaure ;
- [ ] la chaîne de relecture est passée (tests, simplification, design, code) ;
- [ ] aucune donnée personnelle dans le dépôt, qui est public.

## Vue d'ensemble

| Étape | PR | Ce qu'il y gagne |
|---|---|---|
| 1. La bibliothèque | 1 à 3 | Tout est ouvert, à son rythme, avec ses favoris |
| 2. Les premiers récits | 4 et 5 | La vie du Prophète ﷺ dans des paysages en 3D |
| 3. Le texte du jour et Ramadan | 6 et 7 | Une minute par jour, puis une collection de saison |
| 4. La prière entière | 8 à 10 | Il prie du début à la fin |
| 5. Le Coran entier | 11 et 12 | 114 sourates à lire et écouter, 9 textes à mémoriser |
| 6. Les rubriques grandissent | 13 à 21 | Invocations, récits, prophètes, bases, cœur |
| 7. Finition | 22 et 23 | Horaires à titre informatif, contrôle d'ensemble |

**Une seule date : Ramadan, prêt le 31 janvier 2027.** Si la PR 7 n'est pas commencée le 20 janvier, les PR 6 et 7 passent devant tout le reste.

## Étape 1. La bibliothèque

### PR 1. Les ablutions
Les sept leçons déjà construites (8 à 14), leurs gestes en 3D, la correction des signes arabes mal dessinés.
- [x] Leçons, gestes, exercices, sources contrôlées, tests, simplification
- [x] Audit du rendu et corrections
- [x] Relecture du code, passe complète des tests sur les deux moteurs
- [x] Conception et feuille de route ajoutées au dépôt

### PR 2. Tout s'ouvre
- [ ] Plus de verrou ni de « une leçon par jour » ; plusieurs leçons en cours, chacune reprend où elle en était
- [ ] Progression : journées faites converties en leçons terminées, avec leur date, sans perte ; limite de 365 retirée ; version courte retirée, celles déjà faites comptées comme terminées
- [ ] Toutes les phrases liées à un jour ou à un ordre reprises : leçons, prière, fin de séance, accueil, bienvenue, Moi, réserves, description de l'application
- [ ] Pratiques qui se suivent (Al-Ikhlas, ablutions de mémoire) utilisables dans n'importe quel ordre
- [ ] La halte devient une leçon du cœur avec une nouvelle pratique ; la question de révision porte sur ce qu'il a réellement fait, et peut se passer ; une question manquée plusieurs fois ne bloque pas les autres
- [ ] Une question manquée revient même si la leçon a été fermée avant la fin
- [ ] Fin de leçon : la suivante proposée, s'arrêter aussi simple ; animation brève dès la deuxième leçon de la journée
- **Risque** : les données du téléphone. Essai avec de vraies données de la version en ligne avant toute fusion.

### PR 3. Accueil et Apprendre
- [ ] Cinq onglets : Accueil, Apprendre, Prière, Coran, Moi ; chaque leçon à un seul endroit
- [ ] Accueil : une carte « Continuer », avec un ordre conseillé quand une rubrique est finie ; lieux en 3D déplacés dans Apprendre
- [ ] Apprendre : galerie d'arches, rubriques d'au moins trois contenus, leçons terminées visibles
- [ ] Favoris, depuis chaque leçon, retrouvés dans Moi
- [ ] Lumières : seules les étoiles allumées sont dessinées, la salle s'enrichit au-delà de 31, façade de Moi refaite
- [ ] La phrase de l'application à la première ouverture
- **Après cette PR** : essai par l'utilisateur final sur son iPhone, fluidité de la 3D comprise. Ses remarques passent avant la suite.

## Étape 2. Les premiers récits

### PR 4. Le décor vivant et un premier récit
- [ ] Écran de récit : pages tournées du pouce ou au clavier, citation vérifiée mot pour mot, texte source entier, « ce qu'on en garde », mention de l'IA
- [ ] Décor 3D calculé : relief, désert, grotte, mer, ciel, heure du jour ; version fixe
- [ ] « Deux hommes dans une grotte »
- **Condition** : fluide sur l'iPhone, 30 images par seconde. Sinon le décor est simplifié avant d'écrire d'autres récits.

### PR 5. Trois récits de plus
- [ ] L'orphelin et le berger ; Khadija ; Le jour le plus pénible
- [ ] La rubrique « La vie du Prophète ﷺ » s'ouvre avec quatre récits

## Étape 3. Le texte du jour et Ramadan

### PR 6. Le texte du jour
- [ ] Écran d'une minute : texte, geste concret, étoile qui le garde en favori ; arabe et explication repliés
- [ ] 30 premiers textes, clairs sans leur explication, hors textes des leçons et des récits
- [ ] Facultatif, sans accumulation ; textes lus retrouvés dans Moi

### PR 7. La collection Ramadan
*Confirmée le 2 janvier 2027 : l'utilisateur final fera Ramadan. Ses attentes précises ne sont pas connues, il demandera.*
- [ ] Apparaît quand il la déclare ; 15 textes bien contrôlés, dix dernières nuits comprises ; le texte de Ramadan remplace celui du jour
- [ ] Règles et exemptions avec une source vérifiée ; sinon, page « Ce que disent les textes », renvoi à un imam et à un médecin
- [ ] Suivi libre de sa lecture du Coran, dans le livre de son choix

## Étape 4. La prière entière

*Demandé le 2 janvier 2027 ce qu'il récite assis en fin de prière : la question n'a pas été comprise, et il veut que cela reste simple. On ne la repose pas. On montre une seule formule, la mieux établie dans les sources, avec sa référence, et une ligne dit que d'autres formules authentiques existent.*

### PR 8. Finir sa prière
- [ ] Exercice de paroles : écouter si une voix vérifiée existe, répéter, masquer
- [ ] Tachahhoud, prière sur le Prophète ﷺ, salut, chacun avec phonétique comparée à une publication
- [ ] Assise finale et salut en 3D
- [ ] Leçons associées (17 à 23 du programme, sans la halte)

### PR 9. Les cinq prières
- [ ] Prières de 2, 3 et 4 rak'at, du début à la fin, à son rythme
- [ ] Nombre de rak'at et voix haute ou basse, avec leur référence
- [ ] Leçons associées (15, 16, 24 à 27)

### PR 10. Retenir
- [ ] Révision espacée des paroles de la prière, sans dépendre d'une nouvelle leçon
- [ ] Dernières leçons (29 à 31), dont une prière entière sans aide
- **But atteint** : il prie du début à la fin sans l'application.

## Étape 5. Le Coran entier

### PR 11. Lire et écouter
- [ ] 114 sourates : arabe, traduction, audio verset par verset ; la phonétique devient facultative dans l'écran
- [ ] Explication affichée seulement pour les sourates contrôlées, en commençant par les courtes
- [ ] Chargées par morceaux, lisibles hors ligne une fois ouvertes, reprise au dernier verset, versets favoris ; poids de départ de l'application inchangé
- [ ] Signes arabes contrôlés sur tout le texte

### PR 12. Mémoriser
- [ ] An-Nas, Al-Kawthar, Al-Asr, Al-Kafirun, Al-Ma'un, Ayat al-Kursi, qui s'ajoutent aux trois existantes
- [ ] Phonétique de chacune comparée à une publication

## Étape 6. Les rubriques grandissent

Ordre à revoir avec lui selon ce qu'il aime : l'application ne mesure rien, il faut le lui demander.

- [ ] **PR 13. Les invocations** : 11 fiches par situation, chacune avec une phonétique vérifiée
- [ ] **PR 14. La vie du Prophète ﷺ, La Mecque** : L'armée de l'éléphant ; Les années dures ; Le voyage d'une nuit ; Lis, si une source est trouvée
- [ ] **PR 15. La vie du Prophète ﷺ, Médine** : Médine s'illumine ; Chez lui ; Le retour à La Mecque ; Le départ
- [ ] **PR 16. Les prophètes, première série** : Adam, Nouh, Ibrahim et Ismaïl, Youssouf
- [ ] **PR 17. Les prophètes, deuxième série** : Moussa et Haroun, Dawoud, Souleymane
- [ ] **PR 18. Les prophètes, troisième série** : Younous, Zakariya et Yahya, Issa
- [ ] **PR 19. Les bases** : les cinq piliers, la foi et ses six points, 10 leçons
- [ ] **PR 20. Le cœur** : 10 leçons
- [ ] **PR 21. Les courtes sourates** : 8 leçons, et leurs explications contrôlées

## Étape 7. Finition

### PR 22. Les horaires, à titre informatif
*Confirmés le 2 janvier 2027, à titre informatif.*
- [ ] Sur le téléphone, ville choisie ou position, rien n'en sort ; aucune notification
- [ ] Méthode de calcul choisie par lui, affichée ; rappel que sa mosquée fait foi
- [ ] Comparaison avec des horaires publiés, sur plusieurs dates

### PR 23. Contrôle d'ensemble
- [ ] Parcours complet sur l'iPhone : installation, hors ligne, 3D, audio, sauvegarde
- [ ] Recherche dans la bibliothèque
- [ ] Accessibilité, poids, présentation du dépôt à jour
- [ ] Relecture croisée : aucune contradiction entre leçons, récits et fiches

## Ses demandes, et où elles sont

| Demande | PR |
|---|---|
| Plus de 365 jours, de compte à rebours, de retard, de pression | 2, 3 |
| Commencer n'importe quelle leçon, revenir, sans limite de temps | 2 |
| Garder leçons terminées et favoris | 2, 3 |
| Cinq minutes ou une heure | 2, 3 |
| Le Coran : sourates, versets, explications | 11, 12, 21 |
| Les bases : croyance, piliers | 3, 19 |
| Les bases : histoire | 4, 5, 14 à 18 ; il confirme d'abord les prophètes, la suite plus tard |
| Les invocations, du quotidien et des moments difficiles | 13 |
| La prière : apprentissage et explications | 1, 8 à 10 |
| La prière : horaires | 22, à titre informatif |
| Spiritualité et développement personnel | 3, 6, 20 |
| La vie du Prophète ﷺ | 4, 5, 14, 15 |
| Les histoires des prophètes | 16 à 18 |
| Impressionnant, fluide, clair, sources en petites lignes | toutes |
| Ramadan (premier projet) | 7 |

**Du premier projet, en réserve** : calendrier hégirien et jeûnes, Qibla, cours d'arabe, examens, badges, journal, statistiques, le Dôme du Rocher en 3D. Rien de cela n'est affiché ni promis. On y revient s'il le demande.

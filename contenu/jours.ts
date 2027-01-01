import type { Jour } from './types.ts'

export const JOURS: Jour[] = [
  {
    n: 1, version: 1, titre: 'Il est tout proche', resume: 'Une leçon, un verset, un peu de pratique.',
    lecon: [
      { texte: "Quand on revient vers la foi, on imagine souvent une longue distance à parcourir. Le verset d'aujourd'hui dit l'inverse.", appui: { coran: [2, 186] } },
      { texte: "Des gens s'interrogent sur Allah. La réponse tient en un mot : proche. En arabe, qarîb, de la même racine que qurb, la proximité, qui donne son nom à cette application.", appui: { coran: [2, 186] } },
      { texte: "Le verset relie ensuite deux choses. Allah exauce celui qui L'invoque sincèrement. Il appelle donc à se soumettre à Ses commandements et à croire en Lui.", appui: { coran: [2, 186] } },
      { texte: "L'explication abrégée ajoute qu'il n'y a besoin ni d'intermédiaire, ni d'élever la voix. Tu peux commencer tout bas.", appui: { coran: [2, 186] } },
    ],
    source: { coran: [2, 186] },
    pratique: { type: 'memoriser', titre: 'À retenir par cœur', consigne: 'Al-Ikhlas, premier verset sur quatre. Écoute-le, dis-le trois fois à voix haute, puis cache-le et récite.', sourate: 112, versets: [1] },
    questions: [
      { q: 'Dans ce verset, comment Allah Se décrit-Il ?', choix: ['Tout proche', 'Juge', 'Créateur'], bonne: 0, correction: 'Le mot arabe est qarîb, proche. Il a la même racine que qurb, la proximité.', source: { coran: [2, 186] } },
      { q: "Selon l'explication abrégée, que faut-il pour L'invoquer ?", choix: ['Une voix forte', 'Un intermédiaire', 'Ni l’un ni l’autre'], bonne: 2, correction: "Elle précise qu'il n'est nul besoin d'intermédiaires ni d'élever la voix.", source: { coran: [2, 186] } },
    ],
    action: 'Prends une minute au calme. Parle à Allah avec tes mots : une chose dont tu Le remercies, une chose que tu Lui demandes.',
  },
  {
    n: 2, version: 1, titre: "L'intention d'abord", resume: 'Un hadith très court, puis les deux premiers gestes de la prière.',
    lecon: [
      { texte: 'Deux personnes font le même geste. De l’extérieur, rien ne les distingue. Ce qui les sépare est à l’intérieur : la raison pour laquelle elles le font.', appui: { hadith: '66511' } },
      { texte: "Le hadith d'aujourd'hui prend l'exemple d'un voyage, l'émigration. L'un part pour Allah et Son messager, l'autre pour un intérêt d'ici-bas. Ils font le même trajet, mais chacun n'obtient que ce qu'il cherchait.", appui: { hadith: '66511' } },
      { texte: "L'explication va plus loin. Même une action ordinaire, comme manger ou boire, est récompensée quand on la fait pour se rapprocher d'Allah.", appui: { hadith: '66511' } },
      { texte: 'Avant ta prochaine prière, prends donc une seconde pour te demander pour qui tu te lèves.', appui: { hadith: '66511' } },
    ],
    source: { hadith: '66511' },
    pratique: { type: 'prier', titre: 'Entrer dans la prière', consigne: 'Deux positions. Lis, puis exerce-toi debout, lentement.', positions: [0, 1] },
    questions: [
      { q: "Que vaut une action, d'après ce hadith ?", choix: ['Ce que les autres en pensent', 'Son intention', 'Sa durée'], bonne: 1, correction: 'Les actes ne valent que par les intentions : chacun obtient ce qu’il a eu l’intention de faire.', source: { hadith: '66511' } },
      { q: "D'après l'explication, un repas peut-il être récompensé ?", choix: ['Oui, selon l’intention', 'Non, jamais', 'Seulement en voyage'], bonne: 0, correction: 'Oui. Une action habituelle faite pour se rapprocher d’Allah est récompensée.', source: { hadith: '66511' } },
    ],
    action: "Choisis une chose que tu fais chaque jour sans y penser. Aujourd'hui, fais-la avec l'intention de te rapprocher d'Allah.",
  },
  {
    n: 3, version: 1, titre: 'Ce que tu récites déjà', resume: 'Al-Fatiha, relue comme pour la première fois.',
    lecon: [
      { texte: "Il y a des mots que l'on connaît au point de ne plus les entendre. Al-Fatiha en fait peut-être partie. Aujourd'hui, on s'arrête sur elle.", appui: { hadith: '10112' } },
      { texte: 'Un compagnon raconte que le Prophète ﷺ a promis de lui enseigner la plus majestueuse sourate du Coran avant de sortir de la mosquée, puis lui a pris la main. C’était Al-Fatiha, celle que l’on répète à chaque cycle de prière.', appui: { hadith: '10112' } },
      { texte: "L'explication rapporte plusieurs raisons à l'un de ses noms. L'une d'elles est qu'elle a deux parties : l'éloge, puis la demande.", appui: { hadith: '10112' } },
      { texte: 'La demande, c’est d’être guidé dans le droit chemin. En la relisant, cherche l’endroit où tu passes de l’une à l’autre.', appui: { coran: [1, 6] } },
    ],
    source: { hadith: '10112' },
    pratique: { type: 'memoriser', titre: 'Relire pour comprendre', consigne: 'Récite chaque verset, puis lis sa traduction avant de passer au suivant.', sourate: 1, versets: [1, 2, 3, 4, 5, 6, 7] },
    questions: [
      { q: 'Quelle est la plus majestueuse sourate du Coran, d’après ce hadith ?', choix: ['Al-Baqara', 'Al-Ikhlas', 'Al-Fatiha'], bonne: 2, correction: 'C’est Al-Fatiha, aussi appelée les sept répétés dans ce texte.', source: { hadith: '10112' } },
      { q: "Que demande-t-on à Allah à la fin d'Al-Fatiha ?", choix: ['De nous guider', 'De nous enrichir', 'De nous faire voyager'], bonne: 0, correction: 'Guide-nous dans le droit chemin : c’est le sixième verset.', source: { coran: [1, 6] } },
    ],
    action: 'Dans ta prochaine prière, récite Al-Fatiha un peu plus lentement que d’habitude, en pensant au sens d’un seul verset.',
  },
  {
    n: 4, version: 1, titre: 'Un pas vers Lui', resume: 'Une parole sur la proximité, et la suite d’Al-Ikhlas.',
    lecon: [
      { texte: "Le texte d'aujourd'hui est particulier : le Prophète ﷺ y rapporte une parole de son Seigneur.", appui: { hadith: '6461' } },
      { texte: "La proximité y est exprimée en mesures : l'empan, la coudée, puis la brasse, de la plus petite à la plus grande. Le serviteur se rapproche un peu, et la réponse dépasse toujours ce qu'il a fait. S'il vient en marchant, elle se hâte.", appui: { hadith: '6461' } },
      { texte: "L'explication précise que cela vaut même pour des actes peu nombreux : Allah y répond par plus de récompense et de générosité.", appui: { hadith: '6461' } },
      { texte: "Elle signale aussi que les savants n'ont pas tous compris cette parole de la même façon. Retiens ce que tu peux en faire : commencer par un pas, même court.", appui: { hadith: '6461' } },
    ],
    source: { hadith: '6461' },
    pratique: { type: 'memoriser', titre: "Finir Al-Ikhlas", consigne: 'Le premier verset, puis les trois suivants. Écoute, répète, puis cache un mot sur deux.', sourate: 112, versets: [1, 2, 3, 4] },
    questions: [
      { q: 'Quand le serviteur se rapproche d’un empan, que se passe-t-il ?', choix: ['Allah Se rapproche d’une coudée', 'Il doit attendre', 'Rien ne change'], bonne: 0, correction: 'La réponse dépasse toujours le pas : un empan reçoit une coudée.', source: { hadith: '6461' } },
      { q: "D'après l'explication, des actes peu nombreux comptent-ils ?", choix: ['Non', 'Oui', 'Seulement en groupe'], bonne: 1, correction: 'Oui. L’explication parle d’actes d’obéissance, même s’ils sont peu nombreux.', source: { hadith: '6461' } },
    ],
    action: "Choisis un petit acte que tu sais pouvoir faire aujourd'hui : une prière, un mot gentil, une aide. Fais-le en pensant à ce pas.",
  },
  {
    n: 5, version: 1, titre: 'Le plus près du sol', resume: 'Pourquoi la prosternation compte autant.',
    lecon: [
      { texte: "On se demande parfois quand on est proche d'Allah. Le hadith d'aujourd'hui répond : dans la prosternation.", appui: { hadith: '5382' } },
      { texte: 'On l’appelle le sujûd. C’est, dans ce texte, le moment où le serviteur est le plus proche de son Seigneur.', appui: { hadith: '5382' } },
      { texte: "L'explication en donne la raison : on pose au sol la partie la plus haute et la plus noble de son corps. C'est un geste d'humilité.", appui: { hadith: '5382' } },
      { texte: "Le texte ajoute une consigne simple : multiplier les invocations à ce moment-là. L'humilité est alors à la fois dans le geste et dans la parole.", appui: { hadith: '5382' } },
      { texte: 'La prochaine fois que tu te prosternes, ne te relève pas trop vite. Reste le temps d’une demande.', appui: { hadith: '5382' } },
    ],
    source: { hadith: '5382' },
    pratique: { type: 'prier', titre: "De l'inclinaison au sol", consigne: 'Quatre positions à enchaîner sans te presser.', positions: [2, 3, 4, 5] },
    questions: [
      { q: 'À quel moment le serviteur est-il le plus proche de son Seigneur ?', choix: ['Debout', 'En voyage', 'Prosterné'], bonne: 2, correction: 'C’est lorsqu’il est prosterné.', source: { hadith: '5382' } },
      { q: 'Que demande le texte à ce moment-là ?', choix: ['De se relever vite', 'De multiplier les invocations', 'De rester silencieux'], bonne: 1, correction: 'Le texte demande d’y multiplier les invocations.', source: { hadith: '5382' } },
    ],
    action: 'Dans ta prochaine prosternation, après les paroles habituelles, ajoute une demande, simple et sincère. Pour la langue et les mots à employer pendant la prière, demande à un imam.',
  },
  {
    n: 6, version: 1, titre: 'Toujours revenir', resume: 'Un verset pour les jours où l’on se sent loin.',
    lecon: [
      { texte: "Il y a des jours où l'on se dit que c'est trop tard, ou que l'on a trop à se reprocher. Ce verset s'adresse justement à ceux qui ont fauté.", appui: { coran: [39, 53] } },
      { texte: "Il leur interdit une chose : désespérer de la miséricorde d'Allah. La raison vient aussitôt : Il pardonne tous les péchés.", appui: { coran: [39, 53] } },
      { texte: "L'explication abrégée précise de qui il est question : ceux qui se repentent à Lui. Le pardon n'est donc pas une raison de ne rien changer, mais une raison de revenir.", appui: { coran: [39, 53] } },
      { texte: 'Si quelque chose te pèse, tu peux te tourner vers Lui maintenant, tel que tu es.', appui: { coran: [39, 53] } },
    ],
    source: { coran: [39, 53] },
    pratique: { type: 'reviser', titre: 'Te souviens-tu ?', consigne: "Récite Al-Ikhlas de mémoire, en entier. Découvre ensuite les versets pour vérifier.", sourate: 112, versets: [1, 2, 3, 4] },
    questions: [
      { q: 'Que demande ce verset à ceux qui ont péché ?', choix: ['De s’isoler', 'De ne pas désespérer', 'De se taire'], bonne: 1, correction: 'Ne désespérez pas de la miséricorde d’Allah : c’est le cœur du verset.', source: { coran: [39, 53] } },
      { q: "D'après l'explication abrégée, à qui Allah pardonne-t-Il ?", choix: ['À ceux qui se repentent', 'À ceux qui n’ont jamais fauté', 'À ceux qui savent tout'], bonne: 0, correction: 'Elle précise : les péchés de ceux qui se repentent à Lui.', source: { coran: [39, 53] } },
    ],
    action: 'Pense à une chose que tu regrettes. Demande pardon à Allah, et reviens à Lui sur ce point précis.',
  },
  {
    n: 7, version: 1, titre: 'Cinq piliers', resume: 'La Kaaba, et une rak’a du début à la fin.', lieu: 'kaaba',
    lecon: [
      { texte: "Un édifice tient par ses piliers. C'est l'image choisie ici pour l'islam : cinq piliers le portent, et le reste le complète.", appui: { hadith: '65000' } },
      { texte: "Les voici : l'attestation de foi, la prière, l'aumône obligatoire, le pèlerinage et le jeûne de Ramadan.", appui: { hadith: '65000' } },
      { texte: "Le premier est une attestation, que l'on prononce et que l'on met en pratique : il n'y a aucune divinité digne d'adoration excepté Allah, et Muhammad est Son serviteur et Son messager.", appui: { hadith: '65000' } },
      { texte: 'Le pèlerinage mène à La Mecque, à la Demeure dont parle le texte. Le Coran la nomme : la Kaaba, que tu vois ici.', appui: { coran: [5, 97] } },
      { texte: "C'est aussi dans cette direction que l'on se tourne pour prier. Aujourd'hui, tu t'exerces à une rak'a du début à la fin.", appui: { coran: [2, 144] } },
    ],
    source: { hadith: '65000' },
    pratique: { type: 'prier', titre: "Une rak'a pas à pas", consigne: 'Sept positions, pour t’exercer. Ce n’est pas encore une prière complète.', positions: [0, 1, 2, 3, 4, 5, 6] },
    questions: [
      { q: 'Lequel fait partie des cinq piliers ?', choix: ['Apprendre l’arabe', 'Le jeûne de Ramadan', 'Apprendre la calligraphie'], bonne: 1, correction: 'Le jeûne de Ramadan est cité avec l’attestation de foi, la prière, l’aumône et le pèlerinage.', source: { hadith: '65000' } },
      { q: 'Vers quelle direction se tourne-t-on pour prier ?', choix: ['Vers La Mecque', 'Vers le soleil', 'Vers la porte'], bonne: 0, correction: 'Le Coran demande de tourner son visage vers la Mosquée Sacrée, à La Mecque.', source: { coran: [2, 144] } },
    ],
    action: "Répète les sept positions au calme, lentement, pour que ton corps les retienne. Note ce qui te manque encore pour prier seul, et demande-le à un imam.",
  },
]

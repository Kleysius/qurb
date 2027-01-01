import { ABLUTIONS } from './ablutions.ts'
import type { Lecon } from './types.ts'

export const LECONS: Lecon[] = [
  {
    n: 1, version: 1, titre: 'Il est tout proche', resume: 'Une leçon, un verset, un peu de pratique.',
    commentaire: [
      { texte: "Quand on revient vers la foi, on imagine souvent une longue distance à parcourir. Ce verset dit l'inverse.", appui: { coran: [2, 186] } },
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
    commentaire: [
      { texte: 'Deux personnes font le même geste. De l’extérieur, rien ne les distingue. Ce qui les sépare est à l’intérieur : la raison pour laquelle elles le font.', appui: { hadith: '66511' } },
      { texte: "Ce hadith prend l'exemple d'un voyage, l'émigration. L'un part pour Allah et Son messager, l'autre pour un intérêt d'ici-bas. Ils font le même trajet, mais chacun n'obtient que ce qu'il cherchait.", appui: { hadith: '66511' } },
      { texte: "L'explication va plus loin. Même une action ordinaire, comme manger ou boire, est récompensée quand on la fait pour se rapprocher d'Allah.", appui: { hadith: '66511' } },
      { texte: 'Avant ta prochaine prière, prends donc une seconde pour te demander pour qui tu te lèves.', appui: { hadith: '66511' } },
    ],
    source: { hadith: '66511' },
    pratique: { type: 'prier', titre: 'Entrer dans la prière', consigne: 'Deux positions. Lis, puis exerce-toi debout, lentement.', positions: [0, 1] },
    questions: [
      { q: "Que vaut une action, d'après ce hadith ?", choix: ['Ce que les autres en pensent', 'Son intention', 'Sa durée'], bonne: 1, correction: 'Les actes ne valent que par les intentions : chacun obtient ce qu’il a eu l’intention de faire.', source: { hadith: '66511' } },
      { q: "D'après l'explication, un repas peut-il être récompensé ?", choix: ['Oui, selon l’intention', 'Non, jamais', 'Seulement en voyage'], bonne: 0, correction: 'Oui. Une action habituelle faite pour se rapprocher d’Allah est récompensée.', source: { hadith: '66511' } },
    ],
    action: "Choisis une chose que tu fais chaque jour sans y penser. La prochaine fois, fais-la avec l'intention de te rapprocher d'Allah.",
  },
  {
    n: 3, version: 1, titre: 'Ce que tu récites déjà', resume: 'Al-Fatiha, relue comme pour la première fois.',
    commentaire: [
      { texte: "Il y a des mots que l'on connaît au point de ne plus les entendre. Al-Fatiha en fait peut-être partie. Ici, on s'arrête sur elle.", appui: { hadith: '10112' } },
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
    n: 4, version: 1, titre: 'Un pas vers Lui', resume: 'Une parole sur la proximité, et Al-Ikhlas en entier.',
    commentaire: [
      { texte: "Ce texte est particulier : le Prophète ﷺ y rapporte une parole de son Seigneur.", appui: { hadith: '6461' } },
      { texte: "La proximité y est exprimée en mesures : l'empan, la coudée, puis la brasse, de la plus petite à la plus grande. Le serviteur se rapproche un peu, et la réponse dépasse toujours ce qu'il a fait. S'il vient en marchant, elle se hâte.", appui: { hadith: '6461' } },
      { texte: "L'explication précise que cela vaut même pour des actes peu nombreux : Allah y répond par plus de récompense et de générosité.", appui: { hadith: '6461' } },
      { texte: "Elle signale aussi que les savants n'ont pas tous compris cette parole de la même façon. Retiens ce que tu peux en faire : commencer par un pas, même court.", appui: { hadith: '6461' } },
    ],
    source: { hadith: '6461' },
    pratique: { type: 'memoriser', titre: "Al-Ikhlas, en entier", consigne: 'Quatre versets courts, un par un. Écoute, répète, puis cache un mot sur deux.', sourate: 112, versets: [1, 2, 3, 4] },
    questions: [
      { q: 'Quand le serviteur se rapproche d’un empan, que se passe-t-il ?', choix: ['Allah Se rapproche d’une coudée', 'Il doit attendre', 'Rien ne change'], bonne: 0, correction: 'La réponse dépasse toujours le pas : un empan reçoit une coudée.', source: { hadith: '6461' } },
      { q: "D'après l'explication, des actes peu nombreux comptent-ils ?", choix: ['Non', 'Oui', 'Seulement en groupe'], bonne: 1, correction: 'Oui. L’explication parle d’actes d’obéissance, même s’ils sont peu nombreux.', source: { hadith: '6461' } },
    ],
    action: "Choisis un petit acte que tu sais pouvoir faire : une prière, un mot gentil, une aide. Fais-le en pensant à ce pas.",
  },
  {
    n: 5, version: 1, titre: 'Le plus près du sol', resume: 'Pourquoi la prosternation compte autant.',
    commentaire: [
      { texte: "On se demande parfois quand on est le plus proche d'Allah. Ce hadith répond : dans la prosternation.", appui: { hadith: '5382' } },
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
    commentaire: [
      { texte: "Il y a des jours où l'on se dit que c'est trop tard, ou que l'on a trop à se reprocher. Ce verset s'adresse justement à ceux qui ont fauté.", appui: { coran: [39, 53] } },
      { texte: "Il leur interdit une chose : désespérer de la miséricorde d'Allah. La raison vient aussitôt : Il pardonne tous les péchés.", appui: { coran: [39, 53] } },
      { texte: "L'explication abrégée précise de qui il est question : ceux qui se repentent à Lui. Le pardon n'est donc pas une raison de ne rien changer, mais une raison de revenir.", appui: { coran: [39, 53] } },
      { texte: 'Si quelque chose te pèse, tu peux te tourner vers Lui maintenant, tel que tu es.', appui: { coran: [39, 53] } },
    ],
    source: { coran: [39, 53] },
    pratique: { type: 'reviser', titre: 'Te souviens-tu ?', consigne: "Récite Al-Ikhlas de mémoire, en entier. Découvre ensuite les versets pour vérifier.", sourate: 112, versets: [1, 2, 3, 4] },
    avant: 4,
    questions: [
      { q: 'Que demande ce verset à ceux qui ont péché ?', choix: ['De s’isoler', 'De ne pas désespérer', 'De se taire'], bonne: 1, correction: 'Ne désespérez pas de la miséricorde d’Allah : c’est le cœur du verset.', source: { coran: [39, 53] } },
      { q: "D'après l'explication abrégée, à qui Allah pardonne-t-Il ?", choix: ['À ceux qui se repentent', 'À ceux qui n’ont jamais fauté', 'À ceux qui savent tout'], bonne: 0, correction: 'Elle précise : les péchés de ceux qui se repentent à Lui.', source: { coran: [39, 53] } },
    ],
    action: 'Pense à une chose que tu regrettes. Demande pardon à Allah, et reviens à Lui sur ce point précis.',
  },
  {
    n: 7, version: 1, titre: 'Cinq piliers', resume: 'La Kaaba, et une rak’a du début à la fin.', lieu: 'kaaba',
    commentaire: [
      { texte: "Un édifice tient par ses piliers. C'est l'image choisie ici pour l'islam : cinq piliers le portent, et le reste le complète.", appui: { hadith: '65000' } },
      { texte: "Les voici : l'attestation de foi, la prière, l'aumône obligatoire, le pèlerinage et le jeûne de Ramadan.", appui: { hadith: '65000' } },
      { texte: "Le premier est une attestation, que l'on prononce et que l'on met en pratique : il n'y a aucune divinité digne d'adoration excepté Allah, et Muhammad est Son serviteur et Son messager.", appui: { hadith: '65000' } },
      { texte: 'Le pèlerinage mène à La Mecque, à la Demeure dont parle le texte. Le Coran la nomme : la Kaaba, que tu vois ici.', appui: { coran: [5, 97] } },
      { texte: "C'est aussi dans cette direction que l'on se tourne pour prier. Ici, tu t'exerces à une rak'a du début à la fin.", appui: { coran: [2, 144] } },
    ],
    source: { hadith: '65000' },
    pratique: { type: 'prier', titre: "Une rak'a pas à pas", consigne: 'Sept positions, pour t’exercer. Ce n’est pas encore une prière complète.', positions: [0, 1, 2, 3, 4, 5, 6] },
    questions: [
      { q: 'Lequel fait partie des cinq piliers ?', choix: ['Apprendre l’arabe', 'Le jeûne de Ramadan', 'Apprendre la calligraphie'], bonne: 1, correction: 'Le jeûne de Ramadan est cité avec l’attestation de foi, la prière, l’aumône et le pèlerinage.', source: { hadith: '65000' } },
      { q: 'Vers quelle direction se tourne-t-on pour prier ?', choix: ['Vers La Mecque', 'Vers le soleil', 'Vers la porte'], bonne: 0, correction: 'Le Coran demande de tourner son visage vers la Mosquée Sacrée, à La Mecque.', source: { coran: [2, 144] } },
    ],
    action: "Répète les sept positions au calme, lentement, pour que ton corps les retienne. Note ce qui te manque encore pour prier seul, et demande-le à un imam.",
  },
  {
    n: 8, version: 1, titre: 'Avant de te présenter', resume: 'Quatre gestes, nommés dans un seul verset.',
    commentaire: [
      { texte: 'Avant un rendez-vous qui compte, on se prépare. La prière a aussi sa préparation, et elle commence par de l’eau.', appui: { coran: [5, 6] } },
      { texte: 'Le verset nomme quatre gestes : se laver le visage, se laver les mains jusqu’aux coudes, passer ses mains mouillées sur la tête, se laver les pieds jusqu’aux chevilles. Une note du traducteur leur donne un nom : les petites ablutions.', appui: { coran: [5, 6] } },
      { texte: 'Il parle aussi du manque d’eau, et du bain rituel. Après des rapports conjugaux, c’est ce bain qu’il faut avant de prier : les petites ablutions ne suffisent pas. Une autre leçon, Le grand lavage, le détaille.', appui: { coran: [5, 6] } },
      { texte: 'Puis il donne l’esprit de tout cela : Allah ne veut imposer aucune gêne, mais purifier et combler de Ses bienfaits. Si tu apprends lentement, garde cette phrase en tête.', appui: { coran: [5, 6] } },
    ],
    source: { coran: [5, 6] },
    pratique: { type: 'ablutions', titre: 'Les quatre gestes du verset', consigne: 'La partie concernée est éclairée. Le nombre de fois vient d’un hadith et de son explication, cités dans les précisions.', etapes: [2, 3, 4, 5] },
    questions: [
      { q: 'Que demande le verset pour la tête ?', choix: ['La laver sous l’eau', 'Y passer ses mains mouillées', 'La couvrir'], bonne: 1, correction: 'Pour la tête, il s’agit de passer ses mains mouillées. Le visage, les bras et les pieds, eux, se lavent.', source: { coran: [5, 6] } },
      { q: 'D’après ce verset, que veut Allah ?', choix: ['Purifier et combler de bienfaits', 'Imposer une gêne', 'Rendre la prière rare'], bonne: 0, correction: 'Il ne veut imposer aucune gêne, mais purifier et combler de Ses bienfaits.', source: { coran: [5, 6] } },
    ],
    action: 'La prochaine fois que tu te laves les mains, nomme les quatre gestes du verset, dans l’ordre.',
  },
  {
    n: 9, version: 1, titre: 'Regarde comment il faisait', resume: 'Un compagnon demande de l’eau, et montre.',
    commentaire: [
      { texte: 'Uthman, un compagnon du Prophète ﷺ, demande un récipient d’eau. Il aurait pu tout expliquer avec des mots. Il préfère montrer, pour que ce soit plus clair.', appui: { hadith: '3313' } },
      { texte: 'Il lave ses mains trois fois, puis se rince la bouche et le nez. Il lave son visage trois fois, puis ses bras jusqu’aux coudes, trois fois. Il passe ses mains sur sa tête, une seule fois, précise l’explication. Il finit par les pieds, trois fois.', appui: { hadith: '3313' } },
      { texte: 'Il explique ensuite d’où il tient cela : il a vu le Prophète ﷺ faire ses ablutions de cette manière.', appui: { hadith: '3313' } },
      { texte: 'Le Prophète ﷺ y joint une promesse. À celui qui fait ces ablutions, puis prie deux unités de prière sans se laisser distraire, Allah pardonne ses péchés précédents.', appui: { hadith: '3313' } },
    ],
    source: { hadith: '3313' },
    pratique: { type: 'ablutions', titre: 'Tes ablutions, pas à pas', consigne: 'Six étapes. À vide, ou ton téléphone posé près du lavabo.', etapes: [0, 1, 2, 3, 4, 5] },
    questions: [
      { q: 'Comment Uthman enseigne-t-il les ablutions ?', choix: ['En les montrant', 'En écrivant une lettre', 'En récitant une sourate'], bonne: 0, correction: 'Il demande de l’eau et les fait devant Humran, qui raconte la scène.', source: { hadith: '3313' } },
      { q: 'D’après l’explication, combien de fois passe-t-il ses mains sur sa tête ?', choix: ['Trois fois', 'Sept fois', 'Une seule fois'], bonne: 2, correction: 'Une seule fois. Le visage, les bras et les pieds sont lavés trois fois.', source: { hadith: '3313' } },
    ],
    action: 'Avant ta prochaine prière, fais tes ablutions avec les six étapes, sans te presser.',
  },
  {
    n: 10, version: 1, titre: 'Quand recommencer', resume: 'Des situations où l’on se lave de nouveau.',
    commentaire: [
      { texte: 'Faut-il refaire ses ablutions avant chaque prière ? Non, tant que rien ne les a annulées. Une note du verset des ablutions le précise : il s’adresse à celui qui est en état d’impureté mineure.', appui: { coran: [5, 6] } },
      { texte: 'Après un besoin naturel, on refait les petites ablutions. Après des rapports conjugaux, on prend un bain rituel : c’est ainsi que la note comprend les mots du verset sur la femme.', appui: { coran: [4, 43] } },
      { texte: 'Et si tu as cherché de l’eau sans en trouver, ou si tu es malade et que l’eau te ferait du mal ? De la terre pure la remplace, passée sur le visage et les mains.', appui: { coran: [4, 43] } },
      { texte: 'Le verset s’ouvre sur un autre sujet : ne pas prier en état d’ivresse. Le vin a ensuite été entièrement interdit, rappelle l’explication.', appui: { coran: [4, 43] } },
      { texte: 'Cette liste n’est pas complète. Pour le sommeil, un saignement ou un doute, demande à un imam. Et retiens la fin : Allah est Très Indulgent et Très Clément.', appui: { coran: [4, 43] } },
    ],
    source: { coran: [4, 43] },
    pratique: {
      type: 'situations', titre: 'Situation',
      questions: [
        { q: 'Tu avais fait tes ablutions, puis tu es allé aux toilettes. Que fais-tu avant de prier ?', choix: ['Je refais les petites ablutions', 'Je prie ainsi', 'Je prends un bain rituel'], bonne: 0, correction: 'Un besoin naturel oblige à refaire les petites ablutions avant de prier.', source: { coran: [4, 43] } },
        { q: 'Après des rapports conjugaux, que fais-tu avant de prier ?', choix: ['Je me lave les mains', 'Je refais les petites ablutions', 'Je prends un bain rituel'], bonne: 2, correction: 'Il faut alors les grandes ablutions, c’est-à-dire le bain rituel. Une autre leçon, Le grand lavage, en montre les étapes.', source: { coran: [4, 43] } },
        { q: 'En voyage, tu as cherché de l’eau sans en trouver. Le temps de la prière va finir. Que fais-tu ?', choix: ['Je laisse passer la prière', 'Je me sers de terre pure', 'Je prie sans me purifier'], bonne: 1, correction: 'Le verset prévoit ce cas : de la terre pure, passée sur le visage et les mains. L’explication précise : après avoir cherché de l’eau.', source: { coran: [5, 6] } },
        { q: 'Tu es malade, et te laver à l’eau aggraverait ton état. Que fais-tu ?', choix: ['Je me sers de terre pure', 'Je laisse passer la prière', 'Je prie sans me purifier'], bonne: 0, correction: 'La note du traducteur le permet quand l’eau porte préjudice. Pour une plaie à un seul endroit, la règle peut être différente : demande à un imam.', source: { coran: [4, 43] } },
      ],
    },
    questions: [
      { q: 'Sur quoi passe-t-on la terre pure ?', choix: ['Tout le corps', 'Le visage et les mains', 'La tête et les pieds'], bonne: 1, correction: 'Le verset nomme le visage et les mains. Jusqu’où aller sur les mains ? Les écoles diffèrent.', source: { coran: [4, 43] } },
      { q: 'Comment Allah est-Il nommé à la fin de ce verset ?', choix: ['Le Premier et le Dernier', 'Le Roi', 'Très Indulgent et Très Clément'], bonne: 2, correction: 'Le verset se termine par l’indulgence et la clémence, juste après la facilité accordée quand l’eau manque.', source: { coran: [4, 43] } },
    ],
    action: 'Avant ta prochaine prière, pose-toi une question : depuis mes dernières ablutions, suis-je dans une situation qui oblige à les refaire ? Si tu hésites, refais-les.',
  },
  {
    n: 11, version: 1, titre: 'Grand comme un ongle', resume: 'Un oubli minuscule, corrigé en une phrase.',
    commentaire: [
      { texte: 'Un homme vient de finir ses ablutions. Sur son pied, un endroit grand comme un ongle est resté sec. C’est minuscule, mais le Prophète ﷺ le voit.', appui: { hadith: '8386' } },
      { texte: 'La réponse tient en une phrase : repars, et refais bien tes ablutions. L’homme repart, recommence, puis il prie. Le récit s’arrête là.', appui: { hadith: '8386' } },
      { texte: 'L’explication en tire une règle simple : donner à chaque partie à laver l’eau qui lui revient. S’il en manque, même très peu, les ablutions ne sont pas valables, précisent les enseignements joints au hadith.', appui: { hadith: '8386' } },
      { texte: 'Tu oublieras sans doute quelque chose, toi aussi. Cet homme ne savait pas, d’après ces mêmes enseignements. Il a simplement recommencé. Fais comme lui. Si tu as déjà prié, demande à un imam.', appui: { hadith: '8386' } },
    ],
    source: { hadith: '8386' },
    pratique: { type: 'ordonner', titre: 'Remets-les dans l’ordre', consigne: 'Touche les six gestes, du premier au dernier.', etapes: ABLUTIONS.map((a) => a.nom), source: { hadith: '3313' } },
    questions: [
      { q: 'Qu’est-ce que l’eau n’avait pas touché ?', choix: ['Son visage', 'Un coude', 'Un petit endroit du pied'], bonne: 2, correction: 'Un endroit grand comme un ongle était resté sec. C’est le sens de l’arabe, que la traduction rend par un bout d’ongle.', source: { hadith: '8386' } },
      { q: 'Que fait l’homme après cette remarque ?', choix: ['Il prie tout de suite', 'Il refait ses ablutions, puis il prie', 'Il rentre chez lui'], bonne: 1, correction: 'Il repart, refait ses ablutions, puis fait sa prière.', source: { hadith: '8386' } },
    ],
    action: 'Pendant tes prochaines ablutions, ralentis au moment des pieds. Vérifie que l’eau touche chaque orteil, jusqu’à l’ongle.',
  },
  {
    n: 12, version: 1, titre: 'Le grand lavage', resume: 'Ses étapes, et quand il est nécessaire.',
    commentaire: [
      { texte: 'Il existe un lavage plus complet : le bain rituel, ou grandes ablutions. Aïcha, l’épouse du Prophète ﷺ, décrit comment il le faisait.', appui: { hadith: '3316' } },
      { texte: 'Il commençait par ses mains. Il faisait ses ablutions, comme pour la prière. Il frottait ses cheveux à deux mains, jusqu’à la racine. Il versait de l’eau sur sa tête, trois fois. Enfin, il lavait le reste de son corps.', appui: { hadith: '3316' } },
      { texte: 'Quand est-ce nécessaire ? Notamment après un rapport sexuel, même sans éjaculation, ou après une éjaculation, précisent les enseignements joints au hadith.', appui: { hadith: '3316' } },
      { texte: 'Ils décrivent aussi une forme plus courte, qui suffit : avoir l’intention de se purifier, puis verser de l’eau sur tout le corps, en se rinçant bien la bouche et le nez.', appui: { hadith: '3316' } },
      { texte: 'Pour une situation particulière, demande à un imam.', appui: { hadith: '3316' } },
    ],
    source: { hadith: '3316' },
    pratique: { type: 'ordonner', titre: 'Les étapes du grand lavage', consigne: 'Touche les cinq étapes, de la première à la dernière.', etapes: ['Se laver les mains', 'Faire ses ablutions', 'Frotter ses cheveux, jusqu’à la racine', 'Verser de l’eau trois fois sur la tête', 'Laver le reste du corps'], source: { hadith: '3316' } },
    questions: [
      { q: 'Par quoi commence ce lavage ?', choix: ['Les cheveux', 'Les mains', 'Les pieds'], bonne: 1, correction: 'Il commençait par se laver les mains, puis faisait ses ablutions comme pour la prière.', source: { hadith: '3316' } },
      { q: 'Jusqu’où faisait-il aller l’eau, dans ses cheveux ?', choix: ['Jusqu’à la racine', 'Sur le dessus seulement', 'Elle ne les touchait pas'], bonne: 0, correction: 'Il frottait ses cheveux jusqu’à être sûr que le cuir chevelu soit bien trempé.', source: { hadith: '3316' } },
    ],
    action: 'Sous ta prochaine douche, repasse les cinq étapes dans l’ordre. Si tu en as besoin, fais-les avec l’intention de te purifier.',
  },
  {
    n: 13, version: 1, titre: 'Une moitié de la foi', resume: 'Une courte liste, pleine de lumière.',
    commentaire: [
      { texte: 'Se laver avant de prier peut sembler un détail. Ce hadith lui donne toute sa valeur : la purification est la moitié de la foi.', appui: { hadith: '66526' } },
      { texte: 'Puis une liste s’ouvre. Al-hamdou lillâh, louange à Allah, remplit la balance. La prière est lumière. L’aumône est preuve. La patience est clarté.', appui: { hadith: '66526' } },
      { texte: 'L’explication compare cette clarté à celle du soleil, qui éclaire et qui brûle à la fois. Patienter coûte, car il faut se retenir.', appui: { hadith: '66526' } },
      { texte: 'Le Coran, lui, est un argument pour toi ou contre toi : pour toi si tu le récites et le mets en pratique, contre toi si tu le délaisses.', appui: { hadith: '66526' } },
      { texte: 'La fin est grave : chaque matin, les uns affranchissent leur âme, les autres la conduisent à sa perte. L’affranchir, dit l’explication, c’est se tenir droit dans l’obéissance à Allah.', appui: { hadith: '66526' } },
    ],
    source: { hadith: '66526' },
    pratique: { type: 'ablutions', titre: 'Cette fois, de mémoire', consigne: 'Fais le geste qui vient, puis touche le bouton pour vérifier.', etapes: [0, 1, 2, 3, 4, 5], deTete: true },
    avant: 9,
    questions: [
      { q: 'À quoi ce hadith compare-t-il la prière ?', choix: ['À une lumière', 'À un rempart', 'À une porte'], bonne: 0, correction: 'La prière est lumière, l’aumône est preuve, la patience est clarté.', source: { hadith: '66526' } },
      { q: 'D’après l’explication, quand le Coran est-il un argument pour toi ?', choix: ['Quand tu en possèdes un bel exemplaire', 'Quand tu le récites et le mets en pratique', 'Quand tu le gardes en hauteur'], bonne: 1, correction: 'C’est sa récitation et sa mise en pratique qui comptent.', source: { hadith: '66526' } },
    ],
    action: 'Fais tes ablutions sans regarder l’application. Une fois prêt, remercie Allah en disant : al-hamdou lillâh.',
  },
  {
    n: 14, version: 2, titre: 'Purifier aussi l’intérieur', resume: 'Deux versets très courts, et un moment au calme.',
    commentaire: [
      { texte: 'On se lave avant de prier : un autre verset le demande.', appui: { coran: [5, 6] } },
      { texte: 'Ces deux-là, très courts, parlent de purifier aussi le dedans. Ils décrivent quelqu’un de bienheureux. Il purifie son âme, invoque le nom de son Seigneur et accomplit la prière.', appui: { coran: [87, 14, 15] } },
      { texte: 'De quoi se purifie-t-il ? Du polythéisme et des péchés, dit l’explication abrégée. La note du traducteur ajoute qu’il purifie aussi ses biens, par l’aumône légale.', appui: { coran: [87, 14, 15] } },
      { texte: 'Invoquer, précise encore l’explication, c’est évoquer son Seigneur avec les formules prescrites. Puis vient la prière, accomplie comme il se doit.', appui: { coran: [87, 14, 15] } },
      { texte: 'Avant ta prochaine prière, prends un instant pour revenir à Lui et L’invoquer.', appui: { coran: [87, 14, 15] } },
    ],
    source: { coran: [87, 14, 15] },
    pratique: {
      type: 'moment', titre: 'Un moment au calme', consigne: 'Un exercice proposé par Qurb, pas un rite à suivre. Trois temps, aussi longs que tu veux. Touche le bouton pour passer au suivant.',
      temps: [
        { titre: 'Purifier', texte: 'Pense à une faute que tu veux laisser derrière toi. Demande pardon à Allah, avec tes mots.', appui: { coran: [39, 53] } },
        { titre: 'Invoquer', texte: 'Dis : al-hamdou lillâh, louange à Allah. Autant de fois que tu veux.', appui: { hadith: '66526' } },
        { titre: 'Prier', texte: 'Si c’est l’heure d’une prière, fais tes ablutions s’il le faut, puis va la faire : cette leçon t’attend. Sinon, garde ce calme pour la prochaine.', appui: { coran: [87, 15] } },
      ],
    },
    questions: [
      { q: 'Que fait celui que ces versets disent bienheureux ?', choix: ['Il part loin de chez lui', 'Il purifie son âme, puis invoque et prie', 'Il garde le silence'], bonne: 1, correction: 'Purifier son âme, invoquer le nom de son Seigneur, accomplir la prière : les trois se suivent.', source: { coran: [87, 14, 15] } },
      { q: 'De quoi se purifie-t-il, d’après l’explication ?', choix: ['De la poussière', 'De la fatigue', 'Du polythéisme et des péchés'], bonne: 2, correction: 'L’explication parle d’une purification intérieure : du polythéisme et des péchés.', source: { coran: [87, 14, 15] } },
    ],
    action: 'Fais tes ablutions avant ta prochaine prière. Pendant que l’eau coule, demande à Allah de purifier aussi ton cœur.',
  },
]

import type { Ablution } from './types.ts'

/** Affiché sous les gestes. */
export const AVERTISSEMENT_ABLUTIONS = {
  titre: 'Une façon de faire, parmi celles qui sont reconnues',
  texte: 'Ces gestes suivent le verset et les hadiths cités. Les écoles diffèrent sur des détails, comme l’étendue à essuyer sur la tête. Si tu as appris autrement, demande à un imam avant de changer. Après un rapport sexuel ou une éjaculation, ces gestes ne suffisent pas. Il faut laver tout le corps, avec l’intention de se purifier, en se rinçant la bouche et le nez, d’après les enseignements joints au hadith 3316. Une leçon, Le grand lavage, le détaille.',
}

export const ABLUTIONS: Ablution[] = [
  {
    nom: 'Les mains', figure: 'mains', fois: 3,
    geste: 'Verse de l’eau sur tes mains et lave-les.', appuis: [{ hadith: '3313' }],
    note: 'Se laver les mains avant de les plonger dans l’eau est recommandé, d’après les enseignements joints au hadith. Après le sommeil de la nuit, ils le disent obligatoire. Les écoles diffèrent sur ce point.',
  },
  {
    nom: 'La bouche et le nez', figure: 'bouche',
    geste: 'De la main droite, rince ta bouche. Aspire ensuite un peu d’eau par le nez, puis fais-la ressortir.', appuis: [{ hadith: '3313' }],
    note: 'Ce hadith ne dit pas combien de fois.',
  },
  {
    nom: 'Le visage', figure: 'visage', fois: 3,
    geste: 'Lave tout ton visage, de la naissance des cheveux au bas du menton, barbe comprise.', appuis: [{ coran: [5, 6] }, { hadith: '3313' }],
    note: 'En largeur, d’une oreille à l’autre. Ces limites viennent des enseignements joints au hadith. Ils précisent aussi qu’un seul lavage est obligatoire, et que trois sont recommandés. Il en va de même pour les bras et les pieds.',
  },
  {
    nom: 'Les bras', figure: 'bras', fois: 3,
    geste: 'Lave ton bras droit, du bout des doigts jusqu’au coude compris. Puis le gauche.', appuis: [{ coran: [5, 6] }, { hadith: '3313' }],
    note: 'Commencer par la droite est recommandé, d’après les enseignements joints au hadith.',
  },
  {
    nom: 'La tête', figure: 'tete', fois: 1,
    geste: 'Passe tes mains mouillées sur ta tête, d’avant en arrière.', appuis: [{ coran: [5, 6] }, { hadith: '3313' }],
    note: 'On essuie, on ne lave pas. Le sens et le nombre viennent de l’explication du hadith. Les enseignements joints au hadith y ajoutent les oreilles. Les écoles diffèrent sur l’étendue à essuyer.',
  },
  {
    nom: 'Les pieds', figure: 'pieds', fois: 3,
    geste: 'Lave ton pied droit jusqu’à la cheville comprise, puis le gauche. Ne laisse rien au sec, pas même un endroit grand comme un ongle.', appuis: [{ coran: [5, 6] }, { hadith: '3313' }, { hadith: '8386' }],
  },
]

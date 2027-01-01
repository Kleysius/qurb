import type { Parole, Position } from './types.ts'

/** Affiché sur la page, pas seulement ici. */
export const AVERTISSEMENT = {
  titre: 'Pour t’exercer, pas pour remplacer une prière',
  texte: 'Cette page montre une rak’a, selon une façon reconnue parmi d’autres, d’après les hadiths cités. Les ablutions sont montrées à part. Il y manque les rak’at suivantes, l’assise finale et le salut, qui viendront avec la suite de Qurb. En attendant, demande à un imam.',
}

const akbar: Parole = { ar: 'اللَّهُ أَكْبَرُ', phon: 'Allâhou akbar', fr: 'Allah est plus grand que tout', source: { hadith: '10902' } }
const ala: Parole = { ar: 'سُبْحَانَ رَبِّيَ الأَعْلَى', phon: "Soubhâna rabbiya l-a'lâ", fr: 'Gloire et pureté à mon Seigneur, le Très-Haut', source: { hadith: '3727' } }

export const POSITIONS: Position[] = [
  {
    nom: 'Le takbîr', figure: 'takbir',
    geste: 'Debout, tourné vers La Mecque, lève les mains à hauteur des épaules et dis le takbîr.', appuis: [{ hadith: '10902' }, { hadith: '10901' }],
    paroles: [akbar],
  },
  {
    nom: 'La récitation', figure: 'debout',
    geste: 'Reste debout. Récite Al-Fatiha en entier, ses sept versets, puis ce que tu connais du Coran.', appuis: [{ hadith: '10901' }],
    paroles: [{ ar: 'ٱلۡحَمۡدُ لِلَّهِ رَبِّ ٱلۡعَٰلَمِينَ', phon: "Al-hamdou lillâhi rabbi l-'âlamîn…", fr: 'Louange à Allah, Seigneur de la Création… La suite est dans l’onglet Coran.', source: { coran: [1, 2] } }],
    note: 'La position des mains à ce moment varie selon les écoles. Garde celle que tu as apprise, ou demande à un imam.',
  },
  {
    nom: "L'inclinaison", figure: 'ruku',
    geste: 'Dis le takbîr et incline-toi. Paumes sur les genoux, dos droit, sans baisser ni relever la tête.', appuis: [{ hadith: '10902' }, { hadith: '10901' }],
    paroles: [{ ar: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ', phon: "Soubhâna rabbiya l-'adhîm", fr: 'Gloire et pureté à mon Seigneur, le Majestueux', source: { hadith: '3727' } }],
    note: 'Dans ce hadith, le Prophète ﷺ levait aussi les mains avant de s’incliner et en se relevant. Les écoles diffèrent sur ce point.',
  },
  {
    nom: 'Le redressement', figure: 'droit',
    geste: 'Relève-toi, le dos droit, jusqu’à ce que les os reprennent leur place.', appuis: [{ hadith: '10901' }, { hadith: '10902' }],
    paroles: [
      { ar: 'سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ', phon: "Sami'a Llâhou liman hamidah", fr: 'Allah a entendu quiconque L’a loué', source: { hadith: '3095' } },
      { ar: 'رَبَّنَا وَلَكَ الحَمْدُ', phon: 'Rabbanâ wa laka l-hamd', fr: 'Notre Seigneur, à Toi la louange', source: { hadith: '3095' } },
    ],
  },
  {
    nom: 'La prosternation', figure: 'sujud',
    geste: 'Dis le takbîr et pose le front au sol. Bras écartés des flancs, orteils ouverts. Reste le temps d’être stable.', appuis: [{ hadith: '10901' }, { hadith: '10902' }, { hadith: '3105' }],
    paroles: [ala],
    note: 'Nos sources ne détaillent pas tous les appuis au sol. Un imam peut te les montrer.',
  },
  {
    nom: "L'assise", figure: 'assis',
    geste: 'Dis le takbîr en relevant la tête. Assieds-toi sur le pied gauche, jusqu’à ce que chaque os reprenne sa place.', appuis: [{ hadith: '3105' }, { hadith: '10902' }],
    paroles: [{ ar: 'رَبِّ اغْفِرْ لِي، رَبِّ اغْفِرْ لِي', phon: 'Rabbi ghfir lî, rabbi ghfir lî', fr: 'Seigneur, pardonne-moi. Seigneur, pardonne-moi.', source: { hadith: '65104' } }],
  },
  {
    nom: 'La seconde prosternation', figure: 'sujud',
    geste: 'Dis le takbîr et prosterne-toi comme la première fois. Ensuite, on relève la tête en disant le takbîr, et la prière continue : cette suite n’est pas encore montrée ici.', appuis: [{ hadith: '3105' }, { hadith: '10902' }],
    paroles: [ala],
  },
]

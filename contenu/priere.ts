import type { Parole, Position } from './types.ts'

const takbir: Parole = { ar: 'اللَّهُ أَكْبَرُ', phon: 'Allâhou akbar', fr: 'Allah est plus grand que tout', source: { hadith: '10902' } }

/** Une façon de prier parmi les façons reconnues, d'après les hadiths cités. */
export const POSITIONS: Position[] = [
  {
    nom: 'Le takbîr', figure: 'takbir',
    geste: 'Debout, face à La Mecque, lève les mains à hauteur des épaules.', appuiGeste: { hadith: '10902' },
    paroles: [takbir],
  },
  {
    nom: 'La récitation', figure: 'debout',
    geste: 'Reste debout et récite Al-Fatiha, puis ce que tu connais du Coran.', appuiGeste: { hadith: '10901' },
    paroles: [{ ar: 'ٱلۡحَمۡدُ لِلَّهِ رَبِّ ٱلۡعَٰلَمِينَ', phon: "Al-hamdou lillâhi rabbi l-'âlamîn…", fr: 'Louange à Allah, Seigneur de la Création', source: { coran: [1, 2] } }],
    note: 'La position des mains à ce moment varie selon les écoles. Suis celle que tu as apprise, ou demande à un imam.',
  },
  {
    nom: "L'inclinaison", figure: 'ruku',
    geste: 'Dis le takbîr et incline-toi. Paumes sur les genoux, dos droit, tête dans son prolongement.', appuiGeste: { hadith: '10902' },
    paroles: [{ ar: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ', phon: "Soubhâna rabbiya l-'adhîm", fr: 'Gloire à mon Seigneur, le Majestueux', source: { hadith: '3727' } }],
    note: 'Certains lèvent aussi les mains avant de s’incliner et en se relevant, comme dans ce hadith. Les écoles diffèrent sur ce point.',
  },
  {
    nom: 'Le redressement', figure: 'droit',
    geste: 'Relève-toi, bien droit, jusqu’à retrouver ton équilibre.', appuiGeste: { hadith: '10902' },
    paroles: [
      { ar: 'سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ', phon: "Sami'a Llâhou liman hamidah", fr: 'Allah a entendu quiconque L’a loué', source: { hadith: '3095' } },
      { ar: 'رَبَّنَا وَلَكَ الحَمْدُ', phon: 'Rabbanâ wa laka l-hamd', fr: 'Notre Seigneur, à Toi la louange', source: { hadith: '3095' } },
    ],
  },
  {
    nom: 'La prosternation', figure: 'sujud',
    geste: 'Dis le takbîr et pose le front au sol, les bras écartés des flancs. Prends le temps de te stabiliser.', appuiGeste: { hadith: '10901' },
    paroles: [{ ar: 'سُبْحَانَ رَبِّيَ الأَعْلَى', phon: "Soubhâna rabbiya l-a'lâ", fr: 'Gloire à mon Seigneur, le Très-Haut', source: { hadith: '3727' } }],
  },
  {
    nom: "L'assise", figure: 'assis',
    geste: 'Relève la tête et assieds-toi sur le pied gauche, un instant, calmement.', appuiGeste: { hadith: '10902' },
    paroles: [{ ar: 'رَبِّ اغْفِرْ لِي', phon: 'Rabbi ghfir lî', fr: 'Seigneur, pardonne-moi', source: { hadith: '65104' } }],
  },
  {
    nom: 'La seconde prosternation', figure: 'sujud',
    geste: 'Prosterne-toi de nouveau, comme la première fois. La raka’a est complète.', appuiGeste: { hadith: '10902' },
    paroles: [{ ar: 'سُبْحَانَ رَبِّيَ الأَعْلَى', phon: "Soubhâna rabbiya l-a'lâ", fr: 'Gloire à mon Seigneur, le Très-Haut', source: { hadith: '3727' } }],
  },
]

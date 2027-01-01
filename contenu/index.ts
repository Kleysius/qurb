import coranBrut from '../sources/coran.json'
import hadithsBruts from '../sources/hadiths.json'
import type { Coran, Hadith } from '../sources/types.ts'
import { sourate } from './sourates.ts'
import type { Ref } from './types.ts'

/** QuranEnc note les trois tanwîn ouverts par des signes que nos polices dessinent autrement. L'écran emploie les signes Unicode prévus pour eux ; la source reste intacte. */
const TANWIN: Record<string, string> = { '\u0657': '\u08F0', '\u065E': '\u08F1', '\u0656': '\u08F2' }
export const graphie = (ar: string) => ar.replace(/[\u0656\u0657\u065E]/g, (c) => TANWIN[c]!)
const brut = coranBrut as Coran
export const coran: Coran = { ...brut, versets: Object.fromEntries(Object.entries(brut.versets).map(([k, v]) => [k, { ...v, ar: graphie(v.ar) }])) }
export const hadiths = hadithsBruts as Record<string, Hadith>
export const verset = (s: number, v: number) => coran.versets[`${s}:${v}`]!

const AUTRES: Record<number, string> = { 2: 'Al-Baqara', 4: 'An-Nisa', 5: 'Al-Maïda', 39: 'Az-Zumar', 87: "Al-A'la" }
const nomSourate = (n: number) => AUTRES[n] ?? sourate(n).nom

export interface TexteSource { cle: string; genre: 'Coran' | 'Hadith'; reference: string; ar: string; fr: string; notes: string; explication: string; enseignements: string[]; provenance: string; version: string; explicationVersion: string }

export function texteDe(ref: Ref): TexteSource {
  if ('coran' in ref) {
    const [s, v, fin = v] = ref.coran
    const t = Array.from({ length: fin - v + 1 }, (_, i) => { const x = coran.versets[`${s}:${v + i}`]; if (!x) throw new Error(`Verset absent : ${s}:${v + i}`); return x })
    const joindre = (c: 'ar' | 'fr' | 'notes' | 'explication', par: string) => t.map((x) => x[c].trim()).filter(Boolean).join(par), num = fin > v ? `${s}:${v}-${fin}` : `${s}:${v}`
    return { cle: `coran ${num}`, genre: 'Coran', reference: `${nomSourate(s)}, ${num}`, ar: joindre('ar', '\n'), fr: joindre('fr', ' '), notes: joindre('notes', '\n'), explication: joindre('explication', '\n'), enseignements: [], provenance: '', version: coran.versions.traduction, explicationVersion: coran.versions.explication }
  }
  const h = hadiths[ref.hadith]
  if (!h) throw new Error(`Hadith absent : ${ref.hadith}`)
  return { cle: `hadith ${h.id}`, genre: 'Hadith', reference: `HadeethEnc ${h.id}`, ar: h.ar, fr: h.fr, notes: '', explication: h.explication, enseignements: h.enseignements ?? [], provenance: `${h.attribution}. Degré : ${h.degre.toLowerCase()}.`, version: `HadeethEnc.com, no ${h.id}`, explicationVersion: `HadeethEnc.com, no ${h.id}` }
}
export const nomCourt = (ref: Ref) => ('coran' in ref ? `Coran ${ref.coran[0]}:${ref.coran.slice(1).join('-')}` : `Hadith ${ref.hadith}`)

/** Écarts trouvés entre une explication française et son original arabe. Le texte reste intact : l'écart est dit à côté. */
export const RESERVES: Record<string, string> = {
  'coran 5:6': 'Un écart à connaître : en français, cette explication parle des poignets. Son original arabe dit les coudes, comme le verset. Suis le verset.',
  'hadith 8386': 'Deux écarts à connaître : là où le français parle d’un bout d’ongle, l’arabe parle d’un endroit du pied grand comme un ongle. Et là où le français demande de recommencer si peu de temps a passé, l’original arabe dit : si beaucoup de temps a passé.',
  'hadith 3316': 'Un écart à connaître : en français, ces enseignements parlent d’un lavage partiel. L’original arabe dit : un lavage qui suffit.',
}

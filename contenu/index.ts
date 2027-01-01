import coranBrut from '../sources/coran.json'
import hadithsBruts from '../sources/hadiths.json'
import type { Coran, Hadith } from '../sources/types.ts'
import { sourate } from './sourates.ts'
import type { Ref } from './types.ts'

export const coran = coranBrut as Coran
export const hadiths = hadithsBruts as Record<string, Hadith>
export const verset = (s: number, v: number) => coran.versets[`${s}:${v}`]!

const AUTRES: Record<number, string> = { 2: 'Al-Baqara', 5: 'Al-Maïda', 39: 'Az-Zumar' }
const nomSourate = (n: number) => AUTRES[n] ?? sourate(n).nom

export interface TexteSource { cle: string; genre: 'Coran' | 'Hadith'; reference: string; ar: string; fr: string; notes: string; explication: string; provenance: string; version: string; explicationVersion: string }

export function texteDe(ref: Ref): TexteSource {
  if ('coran' in ref) {
    const [s, v] = ref.coran, t = coran.versets[`${s}:${v}`]
    if (!t) throw new Error(`Verset absent : ${s}:${v}`)
    return { cle: `coran ${s}:${v}`, genre: 'Coran', reference: `${nomSourate(s)}, ${s}:${v}`, ar: t.ar, fr: t.fr, notes: t.notes, explication: t.explication, provenance: '', version: coran.versions.traduction, explicationVersion: coran.versions.explication }
  }
  const h = hadiths[ref.hadith]
  if (!h) throw new Error(`Hadith absent : ${ref.hadith}`)
  return { cle: `hadith ${h.id}`, genre: 'Hadith', reference: `HadeethEnc ${h.id}`, ar: h.ar, fr: h.fr, notes: '', explication: h.explication, provenance: `${h.attribution}. Degré : ${h.degre.toLowerCase()}.`, version: `HadeethEnc.com, no ${h.id}`, explicationVersion: `HadeethEnc.com, no ${h.id}` }
}
export const nomCourt = (ref: Ref) => ('coran' in ref ? `Coran ${ref.coran.join(':')}` : `Hadith ${ref.hadith}`)

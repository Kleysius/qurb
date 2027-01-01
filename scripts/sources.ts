/* Télécharge les textes sources sans les modifier, ou vérifie que la copie locale leur est identique.
   node scripts/sources.ts            écrit sources/*.json
   node scripts/sources.ts --verifier compare sans rien écrire */
import { readFile, writeFile } from 'node:fs/promises'
import { degreAdmis, empreinte, recueilAdmis } from '../sources/regles.ts'
import type { Coran, Hadith, Verset } from '../sources/types.ts'

const SOURATES = [1, 112, 113]
const VERSETS: [number, number][] = [[2, 144], [2, 186], [4, 43], [5, 6], [5, 97], [39, 53], [87, 14], [87, 15]]
const HADITHS = ['66511', '10112', '6461', '5382', '65000', '10902', '10901', '3095', '3105', '3727', '65104', '3313', '8386', '3316', '66526']
/** Leurs enseignements, publiés avec l'explication, sont gardés aussi : des leçons s'appuient dessus. */
const ENSEIGNEMENTS = ['3313', '8386', '3316']

const json = async (url: string) => {
  for (let essai = 1; ; essai++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(20000) })
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      return await r.json()
    } catch (e) {
      if (essai === 3) throw new Error(`${url} : ${(e as Error).message}`)
    }
  }
}
const Q = 'https://quranenc.com/api/v1/translation'
const H = 'https://hadeethenc.com/api/v1'
type Aya = { sura: string; aya: string; arabic_text: string; translation: string; footnotes: string | null }

const verset = (t: Aya, m: Aya): Verset => {
  if (t.sura !== m.sura || t.aya !== m.aya || t.arabic_text !== m.arabic_text) throw new Error(`Versions discordantes : ${t.sura}:${t.aya}`)
  return { s: +t.sura, v: +t.aya, ar: t.arabic_text, fr: t.translation, notes: t.footnotes ?? '', explication: m.translation }
}
const sourate = async (n: number) => {
  const [t, m] = await Promise.all(['french_rashid', 'french_mokhtasar'].map((c) => json(`${Q}/sura/${c}/${n}`)))
  return (t.result as Aya[]).map((a, i) => verset(a, m.result[i]))
}
const unVerset = async ([s, v]: [number, number]) => {
  const [t, m] = await Promise.all(['french_rashid', 'french_mokhtasar'].map((c) => json(`${Q}/aya/${c}/${s}/${v}`)))
  return [verset(t.result, m.result)]
}
const hadith = async (id: string): Promise<Hadith> => {
  const h = await json(`${H}/hadeeths/one/?language=fr&id=${id}`)
  if (!recueilAdmis(h.attribution) || !degreAdmis(h.grade)) throw new Error(`Hadith ${id} hors filtre : ${h.attribution}, ${h.grade}`)
  return { id, titre: h.title, ar: h.hadeeth_ar, fr: h.hadeeth, attribution: h.attribution, degre: h.grade, explication: h.explanation, ...(ENSEIGNEMENTS.includes(id) && { enseignements: h.hints }) }
}

const versets = (await Promise.all([...SOURATES.map(sourate), ...VERSETS.map(unVerset)])).flat()
const coran: Coran = {
  versions: { traduction: 'Rachid Maach, QuranEnc.com, v1.0.6', explication: 'Al-Mokhtasar en français, QuranEnc.com, v1.0.0' },
  versets: Object.fromEntries(versets.map((v) => [`${v.s}:${v.v}`, v])),
}
const hadiths = Object.fromEntries((await Promise.all(HADITHS.map(hadith))).map((h) => [h.id, h]))
const empreintes = Object.fromEntries([
  ...Object.entries(coran.versets).map(([k, v]) => [`coran:${k}`, empreinte(v)]),
  ...Object.entries(hadiths).map(([k, v]) => [`hadith:${k}`, empreinte(v)]),
])

const dossier = new URL('../sources/', import.meta.url)
const local = JSON.parse(await readFile(new URL('empreintes.json', dossier), 'utf8'))
if (process.argv.includes('--verifier')) {
  const ecarts = [...new Set([...Object.keys(local), ...Object.keys(empreintes)])].filter((k) => local[k] !== empreintes[k])
  if (ecarts.length) { console.error('Textes différents de la source :', ecarts.join(', ')); process.exit(1) }
  console.log(`${Object.keys(local).length} textes identiques à leur source.`)
} else {
  /* Un texte changé à la source veut une nouvelle version affichée : jamais l'un sans l'autre. */
  const changes = Object.keys(local).filter((k) => empreintes[k] && local[k] !== empreintes[k])
  if (changes.length && !process.argv.includes('--accepter')) { console.error('Textes changés à la source :', changes.join(', '), '\nRelis-les, corrige les versions dans ce script, puis relance avec --accepter.'); process.exit(1) }
  const ecrire = (nom: string, d: unknown) => writeFile(new URL(nom, dossier), JSON.stringify(d, null, 1) + '\n')
  await Promise.all([ecrire('coran.json', coran), ecrire('hadiths.json', hadiths), ecrire('empreintes.json', empreintes)])
  console.log(`${Object.keys(empreintes).length} textes écrits.`)
}

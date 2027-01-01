import { describe, expect, it } from 'vitest'
import { texteDe, verset } from '../contenu/index.ts'
import { JOURS } from '../contenu/jours.ts'
import { phonetique } from '../contenu/phonetique.ts'
import { POSITIONS } from '../contenu/priere.ts'
import { SOURATES } from '../contenu/sourates.ts'
import publiee from './translitterations.json'

const mots = (t: string) => t.split(/\s+/).filter((m) => /[\p{L}\p{N}]/u.test(m)).length
/** Lettres arabes seules, sans voyelles ni signes de lecture. */
const lettres = (t: string) => t.normalize('NFC').replace(/[^\u0621-\u064A\u0671\s]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/\s+/g, ' ').trim()
const redaction: (readonly [string, string])[] = [...JOURS.flatMap((j) => [
  ...[j.titre, j.resume, j.action, j.pratique.titre, j.pratique.consigne].map((t) => [`jour ${j.n}`, t] as const),
  ...j.lecon.map((p) => [`jour ${j.n}`, p.texte] as const),
  ...j.questions.flatMap((q) => [q.q, q.correction, ...q.choix]).map((t) => [`jour ${j.n}`, t] as const),
]), ...POSITIONS.flatMap((p) => [p.nom, p.geste, p.note ?? '', ...p.paroles.map((x) => x.fr)].map((t) => [p.nom, t] as const))]

describe('les journées', () => {
  it('se suivent à partir de 1', () => expect(JOURS.map((j) => j.n)).toEqual(JOURS.map((_, i) => i + 1)))
  it('n’ont jamais deux fois le même texte principal', () => {
    const cles = JOURS.map((j) => texteDe(j.source).cle)
    expect(new Set(cles).size).toBe(cles.length)
  })
  describe.each(JOURS)('jour $n, $titre', (j) => {
    it('fait entre 80 et 150 mots', () => {
      const n = mots(j.lecon.map((p) => p.texte).join(' '))
      expect(n).toBeGreaterThanOrEqual(80)
      expect(n).toBeLessThanOrEqual(150)
    })
    it('relie chaque paragraphe et chaque correction à un texte présent', () => {
      for (const r of [j.source, ...j.lecon.map((p) => p.appui), ...j.questions.map((q) => q.source)]) expect(texteDe(r).fr).toBeTruthy()
    })
    it('a des questions à réponse unique', () => {
      for (const q of j.questions) {
        expect(new Set(q.choix).size).toBe(q.choix.length)
        expect(q.choix[q.bonne]).toBeTruthy()
        expect(q.correction.length).toBeGreaterThan(15)
      }
    })
    it('propose une pratique qui existe', () => {
      const p = j.pratique
      if (p.type === 'prier') expect(p.positions.every((i) => POSITIONS[i])).toBe(true)
      else for (const v of p.versets) { expect(verset(p.sourate, v)).toBeDefined(); expect(phonetique[`${p.sourate}:${v}`]).toBeDefined() }
    })
  })
})

describe('la rédaction de Qurb', () => {
  it.each(redaction)('%s : « %s »', (_ou, t) => {
    expect(t).not.toMatch(/[«»“”"]/)
    expect(t).not.toMatch(/[\u2013\u2014]|\p{Extended_Pictographic}/u)
    expect(t).not.toMatch(/(prophète|messager|allah)[^.]{0,20} (a dit|dit)\b/i)
  })
})

describe('les paroles de la prière', () => {
  it.each(POSITIONS.flatMap((p) => p.paroles))('$phon figure lettre pour lettre dans sa source', (p) => {
    expect(lettres(texteDe(p.source).ar)).toContain(lettres(p.ar))
  })
  it('un takbîr marque chaque changement de position, sauf le redressement', () => {
    const sans = POSITIONS.filter((p) => !/takbîr/i.test(p.nom + p.geste)).map((p) => p.figure)
    expect(sans).toEqual(['debout', 'droit'])
  })
  it('chaque geste est relié à un texte présent', () => {
    for (const p of POSITIONS) { expect(p.appuis.length).toBeGreaterThan(0); for (const a of p.appuis) expect(texteDe(a).fr).toBeTruthy() }
  })
})

/** Ramène deux notations, française et anglaise, à une même suite de sons. */
const sons = (t: string) => t.toLowerCase()
  .replace(/\blyy/g, 'iyy').normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z]/g, '')
  .replace(/ou|oo/g, 'u').replace(/ee/g, 'i').replace(/ai/g, 'ay').replace(/ch/g, 'sh').replace(/gh/g, 'G').replace(/maGdh|maGd/g, 'maGd').replace(/dh/g, 'z')
  .replace(/(.)\1+/g, '$1')

describe('la phonétique', () => {
  it.each(SOURATES.flatMap((s) => Array.from({ length: s.versets }, (_, i) => [`${s.n}:${i + 1}`, (publiee as unknown as Record<string, string[]>)[s.n]![i]!] as const)))('%s concorde avec la translittération publiée', (cle, pub) => {
    expect(sons(phonetique[cle]!)).toBe(sons(pub))
  })
})

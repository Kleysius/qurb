import { describe, expect, it } from 'vitest'
import { ABLUTIONS, AVERTISSEMENT_ABLUTIONS } from '../contenu/ablutions.ts'
import { ETAPES, lumieres } from '../contenu/etapes.ts'
import { RESERVES, texteDe, verset } from '../contenu/index.ts'
import { JOURS } from '../contenu/jours.ts'
import type { Question } from '../contenu/types.ts'
import { phonetique } from '../contenu/phonetique.ts'
import { POSITIONS } from '../contenu/priere.ts'
import { SOURATES } from '../contenu/sourates.ts'
import publiee from './translitterations.json'

const mots = (t: string) => t.split(/\s+/).filter((m) => /[\p{L}\p{N}]/u.test(m)).length
/** Lettres arabes seules, sans voyelles ni signes de lecture. */
const lettres = (t: string) => t.normalize('NFC').replace(/[^\u0621-\u064A\u0671\s]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/\s+/g, ' ').trim()
/** Toutes les questions d'une journée, celles de la pratique comprises. */
const questions = (j: (typeof JOURS)[number]): Question[] => [...j.questions, ...(j.pratique.type === 'situations' ? j.pratique.questions : [])]
const redaction: (readonly [string, string])[] = [...JOURS.flatMap((j) => [
  ...[j.titre, j.resume, j.action, j.pratique.titre, 'consigne' in j.pratique ? j.pratique.consigne : ''].map((t) => [`jour ${j.n}`, t] as const),
  ...j.lecon.map((p) => [`jour ${j.n}`, p.texte] as const),
  ...(j.pratique.type === 'ordonner' ? j.pratique.etapes : []).map((t) => [`jour ${j.n}`, t] as const),
  ...questions(j).flatMap((q) => [q.q, q.correction, ...q.choix]).map((t) => [`jour ${j.n}`, t] as const),
]), ...POSITIONS.flatMap((p) => [p.nom, p.geste, p.note ?? '', ...p.paroles.map((x) => x.fr)].map((t) => [p.nom, t] as const)),
  ...ABLUTIONS.flatMap((p) => [p.nom, p.geste, p.note ?? ''].map((t) => [p.nom, t] as const)),
  ...[AVERTISSEMENT_ABLUTIONS.titre, AVERTISSEMENT_ABLUTIONS.texte, ...Object.values(RESERVES)].map((t) => ['ailleurs', t] as const)]

describe('les journées', () => {
  it('se suivent à partir de 1', () => expect(JOURS.map((j) => j.n)).toEqual(JOURS.map((_, i) => i + 1)))
  it('n’ont jamais deux fois le même texte principal', () => {
    const cles = JOURS.map((j) => texteDe(j.source).cle)
    expect(new Set(cles).size).toBe(cles.length)
  })
  describe.each(JOURS)('jour $n, $titre', (j) => {
    it('fait entre 80 et 150 mots, ou moins de 80 pour une halte', () => {
      const n = mots(j.lecon.map((p) => p.texte).join(' ')), halte = j.pratique.type === 'halte'
      expect(n).toBeGreaterThanOrEqual(halte ? 30 : 80)
      expect(n).toBeLessThan(halte ? 80 : 151)
    })
    it('relie chaque paragraphe et chaque correction à un texte présent', () => {
      for (const r of [j.source, ...j.lecon.map((p) => p.appui), ...questions(j).map((q) => q.source)]) expect(texteDe(r).fr).toBeTruthy()
    })
    it('a des questions à réponse unique', () => {
      for (const q of questions(j)) {
        expect(new Set(q.choix).size).toBe(q.choix.length)
        expect(q.choix[q.bonne]).toBeTruthy()
        expect(q.correction.length).toBeGreaterThan(15)
      }
    })
    it('propose une pratique qui existe', () => {
      const p = j.pratique
      if (p.type === 'prier') expect(p.positions.every((i) => POSITIONS[i])).toBe(true)
      else if (p.type === 'ablutions') expect(p.etapes.every((i) => ABLUTIONS[i])).toBe(true)
      else if (p.type === 'ordonner') { expect(new Set(p.etapes).size).toBe(p.etapes.length); expect(p.etapes.length).toBeGreaterThanOrEqual(4); expect(p.etapes.length).toBeLessThanOrEqual(6); expect(texteDe(p.source).fr).toBeTruthy() }
      else if (p.type === 'situations') expect(p.questions.length).toBeGreaterThan(1)
      else if (p.type === 'halte') expect(p.jours).toEqual([6, 5, 4, 3, 2, 1].map((k) => j.n - k))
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

describe('une suite de versets', () => {
  it('se lit d’un trait, avec une référence et des notes pour l’ensemble', () => {
    const t = texteDe({ coran: [87, 14, 15] })
    expect(t.ar).toBe(`${verset(87, 14).ar}\n${verset(87, 15).ar}`)
    expect(t.fr).toBe('Bienheureux, en vérité, celui qui purifie son âme[1], qui invoque le nom de son Seigneur et accomplit la prière.')
    expect([t.cle, t.reference, t.notes]).toEqual(['coran 87:14-15', "Al-A'la, 87:14-15", '[1] Et ses biens par l’aumône légale.'])
  })
  it('refuse une suite incomplète', () => expect(() => texteDe({ coran: [87, 14, 16] })).toThrow('87:16'))
})

describe('les ablutions', () => {
  it('suivent l’ordre du hadith : mains, bouche et nez, visage, bras, tête, pieds', () => expect(ABLUTIONS.map((a) => a.figure)).toEqual(['mains', 'bouche', 'visage', 'bras', 'tete', 'pieds']))
  it('comptent trois lavages, une seule fois la tête, et rien quand le hadith ne le dit pas', () => expect(ABLUTIONS.map((a) => a.fois)).toEqual([3, undefined, 3, 3, 1, 3]))
  it('les quatre gestes du verset s’appuient sur lui', () => {
    for (const a of ABLUTIONS) expect(a.appuis.some((r) => texteDe(r).cle === 'coran 5:6')).toBe(['visage', 'bras', 'tete', 'pieds'].includes(a.figure))
  })
  it('chaque geste est relié à un texte présent', () => { for (const a of ABLUTIONS) for (const r of a.appuis) expect(texteDe(r).fr).toBeTruthy() })
})

describe('les réserves', () => {
  it('portent sur un texte présent', () => { for (const k of Object.keys(RESERVES)) { const [genre, n] = k.split(' '), [s, v] = n!.split(':').map(Number); expect(texteDe(genre === 'hadith' ? { hadith: n! } : { coran: [s!, v!] }).cle).toBe(k) } })
  it('sur les hadiths 8386 et 3316 aussi', () => {
    expect(texteDe({ hadith: '8386' }).fr).toContain('bout d’ongle')
    expect(texteDe({ hadith: '8386' }).enseignements!.join(' ')).toContain("s'il n'y a pas eu une longue séparation")
    expect(texteDe({ hadith: '3316' }).enseignements!.join(' ')).toContain('partiel')
  })
  it('sur 5:6, l’écart est bien là : si la source se corrige, la réserve part', () => expect(verset(5, 6).explication).toContain('poignets compris'))
})

describe('les douze étapes', () => {
  it('font 365 jours', () => expect(ETAPES.reduce((n, [, j]) => n + j, 0)).toBe(365))
  it('allument la clef quand l’étape est finie, qu’elle ait 30 ou 31 jours', () => {
    expect([30, 31].map((n) => lumieres(n, 0))).toEqual([30, 31])
    expect([31, 32, 60, 61].map((n) => lumieres(n, 1))).toEqual([0, 1, 29, 31])
    expect([334, 335, 365].map((n) => lumieres(n, 11))).toEqual([0, 1, 31])
  })
})

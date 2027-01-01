import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { coran, graphie, hadiths } from '../contenu/index.ts'
import { POSITIONS } from '../contenu/priere.ts'

/** Caractères couverts par un sous-ensemble de police. */
const couverts = (css: string) => {
  const plages = /unicode-range:([^;]+);/.exec(readFileSync(`node_modules/@fontsource/${css}`, 'utf8'))![1]!.split(',').map((p) => p.trim().slice(2).split('-').map((x) => parseInt(x, 16)))
  return (c: string) => plages.some(([a, b]) => c.codePointAt(0)! >= a! && c.codePointAt(0)! <= (b ?? a)!)
}
const manquants = (textes: string[], css: string) => { const ok = couverts(css); return [...new Set(textes.join(''))].filter((c) => /\p{Script=Arabic}|\p{M}/u.test(c) && !ok(c)).map((c) => c.codePointAt(0)!.toString(16)) }

describe('polices', () => {
  it('chaque signe du Coran existe dans la police embarquée', () => { expect(manquants(Object.values(coran.versets).map((v) => v.ar), 'amiri-quran/arabic-400.css')).toEqual([]) })
  it('les tanwîn ouverts prennent le signe que la police dessine bien, sans toucher au reste', () => {
    expect(graphie('قِيَٰمٗا أَحَدٞ حَرَجٖ')).toBe('قِيَٰمࣰا أَحَدࣱ حَرَجࣲ')
    expect(Object.values(coran.versets).map((v) => v.ar).join('')).not.toMatch(/[\u0656\u0657\u065E]/)
  })
  it('chaque signe des hadiths et des paroles aussi', () => { expect(manquants([...Object.values(hadiths).map((h) => h.ar), ...POSITIONS.flatMap((p) => p.paroles.map((x) => x.ar))], 'amiri/arabic-400.css')).toEqual([]) })
})

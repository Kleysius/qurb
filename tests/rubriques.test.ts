import { describe, expect, it } from 'vitest'
import { LECONS } from '../contenu/lecons.ts'
import { ORDRE, rubrique, rubriqueDe, RUBRIQUES } from '../contenu/rubriques.ts'
import { SOURATES } from '../contenu/sourates.ts'

describe('les rubriques', () => {
  /** Ce que l'on trouve dans l'onglet, en plus des leçons : deux suites de gestes, et les sourates. */
  const AUTRES: Partial<Record<string, number>> = { priere: 2, coran: SOURATES.length }
  it('donnent une place, et une seule, à chaque leçon', () => expect(ORDRE.flat().sort((a, b) => a - b)).toEqual(LECONS.map((l) => l.n)))
  it.each(RUBRIQUES)('$nom : au moins trois contenus', (r) => expect(r.lecons.length + (AUTRES[r.id] ?? 0)).toBeGreaterThanOrEqual(3))
  it('commencent par « Il est tout proche »', () => expect(LECONS[ORDRE[0]![0]! - 1]!.titre).toBe('Il est tout proche'))
  it('se retrouvent par leur nom court ou par une leçon', () => {
    expect(rubrique('coeur')?.nom).toBe('Le cœur')
    expect(rubrique('recits')).toBeUndefined()
    expect(rubriqueDe(9).id).toBe('priere')
  })
  /* Une leçon qui s'appuie sur une autre vient après elle dans l'ordre conseillé. */
  it('respectent ce que chaque leçon demande d’avoir vu', () => { for (const l of LECONS) if (l.avant) expect(ORDRE.flat().indexOf(l.avant)).toBeLessThan(ORDRE.flat().indexOf(l.n)) })
})

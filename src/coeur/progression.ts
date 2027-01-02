import type { JourISO } from './dates.ts'
import type { EnCours, Etat } from './etat.ts'

export const nombreFaits = (e: Etat) => Object.keys(e.lecons).length

/** Terminée en entier. Une version courte d'autrefois compte, mais peut encore être complétée. */
export const entiere = (e: Etat, n: number) => !!e.lecons[n] && !e.lecons[n].courte

/** La seule chose à proposer : la leçon commencée la plus récente, sinon la suivante de la rubrique où il était, sinon la première d'une autre, dans l'ordre des rubriques. Rien quand tout est fait. */
export function conseil(e: Etat, rubriques: number[][]): { lecon: number; reprise: boolean } | null {
  const toutes = rubriques.flat(), commencees = Object.keys(e.enCours).map(Number).filter((n) => toutes.includes(n))
  commencees.sort((a, b) => Number(b === e.derniere) - Number(a === e.derniere) || e.enCours[b]!.vu.localeCompare(e.enCours[a]!.vu) || a - b)
  if (commencees[0]) return { lecon: commencees[0], reprise: true }
  const ici = rubriques.find((r) => r.includes(e.derniere!)) ?? [], suite = ici.slice(ici.indexOf(e.derniere!) + 1)
  const lecon = [...suite, ...ici, ...toutes].find((n) => !e.lecons[n])
  return lecon ? { lecon, reprise: false } : null
}

/** Garde la place dans une leçon ; changer d'étape oublie le rang. Sans effet si une autre fenêtre vient de la terminer. */
export function avancer(e: Etat, n: number, auj: JourISO, plus: Partial<Pick<EnCours, 'etape' | 'fautes' | 'rang'>>): Etat {
  if (entiere(e, n)) return e
  const { rang, ...place } = { etape: 1, ...e.enCours[n] }
  return { ...e, derniere: n, enCours: { ...e.enCours, [n]: { ...place, ...(rang !== undefined && !plus.etape && { rang }), ...plus, vu: auj } } }
}

/** Relire une leçon finie retient seulement quelle version a été lue. */
export const relire = (e: Etat, n: number, contenu: number): Etat => (e.lecons[n] ? { ...e, lecons: { ...e.lecons, [n]: { ...e.lecons[n], contenu } } } : e)

/** Refaire une leçon garde sa première date. */
export function terminer(e: Etat, n: number, auj: JourISO, contenu: number): Etat {
  const { [n]: _, ...enCours } = e.enCours
  return { ...e, derniere: n, enCours, lecons: { ...e.lecons, [n]: { fait: e.lecons[n]?.fait ?? auj, contenu } } }
}

import { ajouter, ecart, type JourISO } from './dates.ts'
import type { Etat, Rappel } from './etat.ts'
import { entiere } from './progression.ts'

/** Une leçon passée revient après 1, 7 puis 30 jours. Ensuite elle est acquise. */
export const PALIERS_RAPPEL = [1, 7, 30]

/** Où en est une leçon. Jamais interrogée, elle est à revoir dès le lendemain. */
const suivi = (e: Etat, n: number): Rappel => e.rappels[n] ?? { palier: 0, prochaine: ajouter(e.lecons[n]!.fait, PALIERS_RAPPEL[0]!) }
/** Une échéance trop lointaine vient d'une horloge déréglée : elle est due. */
const du = (r: Rappel, auj: JourISO) => { const d = ecart(auj, r.prochaine), p = PALIERS_RAPPEL[r.palier]; return p !== undefined && (d <= 0 || d > p + 1) }

/** Les deux questions d'une leçon alternent à chaque réussite. Manquée, la même revient. */
export const questionDe = (e: Etat, n: number) => (e.rappels[n]?.palier ?? 0) % 2

/** Manquée une fois, une question passe devant. Manquée encore, elle reprend son rang : elle ne bloque pas les autres. */
const pressee = (e: Etat, n: number) => (e.rappels[n]?.manques === 1 ? 0 : 1)
/** Une leçon à revoir, une fois par jour au plus. Lue en version courte, elle n'a pas montré ses questions. */
export function rappelDu(e: Etat, auj: JourISO): number | null {
  if (e.rappelLe === auj) return null
  const dus = Object.keys(e.lecons).map(Number).filter((n) => entiere(e, n) && du(suivi(e, n), auj))
  return dus.sort((a, b) => pressee(e, a) - pressee(e, b) || suivi(e, a).prochaine.localeCompare(suivi(e, b).prochaine) || a - b)[0] ?? null
}

const noter = (e: Etat, n: number, auj: JourISO, r: Rappel): Etat => ({ ...e, rappelLe: auj, rappels: { ...e.rappels, [n]: r } })

export function repondreRappel(e: Etat, n: number, su: boolean, auj: JourISO): Etat {
  if (!e.lecons[n]) return e
  const r = suivi(e, n)
  if (!su) return noter(e, n, auj, { palier: 0, prochaine: ajouter(auj, PALIERS_RAPPEL[0]!), manques: (r.manques ?? 0) + 1 })
  if (!du(r, auj)) return e
  return noter(e, n, auj, { palier: r.palier + 1, prochaine: ajouter(auj, PALIERS_RAPPEL[r.palier + 1] ?? 0) })
}

/** Passer ne compte pas comme une erreur : la question attend son tour, derrière les autres. */
export function passerRappel(e: Etat, n: number, auj: JourISO): Etat {
  if (!e.lecons[n] || !du(suivi(e, n), auj)) return e
  return noter(e, n, auj, { palier: suivi(e, n).palier, prochaine: ajouter(auj, 1) })
}

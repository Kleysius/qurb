import { ajouter, ecart, type JourISO } from './dates.ts'
import type { Etat } from './etat.ts'

/** Une journée passée revient après 1, 7 puis 30 jours. Ensuite elle est acquise. */
export const PALIERS_RAPPEL = [1, 7, 30]

/** Où en est une journée. Jamais interrogée, elle est à revoir dès le lendemain. */
const suivi = (e: Etat, n: number) => e.rappels?.[n] ?? { palier: 0, prochaine: ajouter(e.jours[n]!.fait, PALIERS_RAPPEL[0]!) }
/** Une échéance trop lointaine vient d'une horloge déréglée : elle est due. */
const du = (r: { palier: number; prochaine: JourISO }, auj: JourISO) => { const d = ecart(auj, r.prochaine), p = PALIERS_RAPPEL[r.palier]; return p !== undefined && (d <= 0 || d > p + 1) }

/** Les deux questions du jour alternent à chaque réussite. Manquée, la même revient. */
export const questionDe = (e: Etat, n: number) => (e.rappels?.[n]?.palier ?? 0) % 2

const manquee = (e: Etat, n: number) => (e.rappels?.[n]?.palier === 0 ? 0 : 1)
/** Une seule journée à revoir : d'abord une question manquée, sinon la plus ancienne. Une journée lue en version courte n'a pas montré ses questions. */
export function rappelDu(e: Etat, auj: JourISO): number | null {
  const dus = Object.keys(e.jours).map(Number).filter((n) => !e.jours[n]!.courte && du(suivi(e, n), auj))
  return dus.sort((a, b) => manquee(e, a) - manquee(e, b) || suivi(e, a).prochaine.localeCompare(suivi(e, b).prochaine) || a - b)[0] ?? null
}

export function repondreRappel(e: Etat, n: number, su: boolean, auj: JourISO): Etat {
  if (!e.jours[n]) return e
  const r = suivi(e, n)
  if (su && !du(r, auj)) return e
  const palier = su ? r.palier + 1 : 0
  return { ...e, rappels: { ...e.rappels, [n]: { palier, prochaine: ajouter(auj, PALIERS_RAPPEL[palier] ?? 0) } } }
}

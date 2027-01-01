import { ecart, type JourISO } from './dates.ts'
import type { Etat } from './etat.ts'

export interface Situation { type: 'seance' | 'demain' | 'fini'; jour: number }

export const nombreFaits = (e: Etat) => Object.keys(e.jours).length

/** Une nouvelle séance par jour au plus, sans jamais compter de retard. */
export function situation(e: Etat, auj: JourISO, total: number): Situation {
  let jour = 1
  while (e.jours[jour]) jour++
  if (jour > total) return { type: 'fini', jour: total }
  const hier = e.jours[jour - 1]
  /* Au-delà d'un jour dans le futur, c'est l'horloge du téléphone qui s'est trompée. */
  const avance = hier ? ecart(auj, hier.fait) : -1
  return { type: avance === 0 || avance === 1 ? 'demain' : 'seance', jour }
}

export function commencer(e: Etat, jour: number, auj: JourISO): Etat {
  const etape = e.enCours?.jour === jour ? e.enCours.etape : 0
  return { ...e, enCours: { jour, etape, debut: auj } }
}

export const avancer = (e: Etat, etape: number): Etat => (e.enCours ? { ...e, enCours: { ...e.enCours, etape } } : e)
/** Fermer la séance garde l'étape : elle reprendra là. */
export const quitter = (e: Etat): Etat => e

export function terminer(e: Etat, jour: number, auj: JourISO, contenu: number, courte = false): Etat {
  const deja = e.jours[jour]
  const debut = !courte && e.enCours?.jour === jour ? e.enCours.debut : auj
  /* Finie juste après minuit, la séance reste celle de la veille. */
  const fait = deja?.fait ?? (ecart(debut, auj) === 1 ? debut : auj)
  return { ...e, enCours: e.enCours?.jour === jour ? null : e.enCours, jours: { ...e.jours, [jour]: { fait, courte: courte && (deja?.courte ?? true), contenu } } }
}

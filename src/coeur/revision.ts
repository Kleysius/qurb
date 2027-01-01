import { ajouter, ecart, type JourISO } from './dates.ts'
import { PALIERS, type Etat } from './etat.ts'

/** Une échéance plus lointaine que le plus long palier vient d'une horloge déréglée : elle est due. */
const due = (prochaine: JourISO, auj: JourISO) => { const d = ecart(auj, prochaine); return d <= 0 || d > PALIERS.at(-1)! }

export const revisionsDues = (e: Etat, auj: JourISO) =>
  Object.entries(e.revisions).filter(([, r]) => due(r.prochaine, auj)).sort(([, a], [, b]) => a.prochaine.localeCompare(b.prochaine)).map(([id]) => id)

export function repondreRevision(e: Etat, id: string, su: boolean, auj: JourISO): Etat {
  const r = e.revisions[id]
  if (su && r && !due(r.prochaine, auj)) return e
  const palier = !su || !r ? 0 : Math.min(r.palier + 1, PALIERS.length - 1)
  return { ...e, revisions: { ...e.revisions, [id]: { palier, prochaine: ajouter(auj, PALIERS[palier]!) } } }
}

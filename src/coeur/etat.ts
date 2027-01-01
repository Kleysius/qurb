import { estJour, type JourISO } from './dates.ts'

export interface JourFait { fait: JourISO; courte: boolean; contenu: number }
export interface Revision { palier: number; prochaine: JourISO }
export interface Etat {
  version: 1
  jours: Record<string, JourFait>
  enCours: null | { jour: number; etape: number; debut: JourISO }
  prieres: Record<JourISO, boolean[]>
  revisions: Record<string, Revision>
  /** Journées passées déjà redemandées. Absent des données écrites avant la deuxième semaine. */
  rappels?: Record<string, Revision>
  reglages: { theme: 'auto' | 'clair' | 'sombre'; recitateur: 'husary' | 'alafasy' }
  accueilVu: boolean
  /** Nombre de séances faites lors de la dernière sauvegarde. */
  seancesSauvees: number
}

export const PALIERS = [1, 3, 7, 14, 30, 60]

export const etatInitial = (): Etat => ({
  version: 1, jours: {}, enCours: null, prieres: {}, revisions: {},
  reglages: { theme: 'auto', recitateur: 'husary' }, accueilVu: false, seancesSauvees: 0,
})

export class ErreurSauvegarde extends Error {
  code: 'illisible' | 'motdepasse' | 'version'
  constructor(code: 'illisible' | 'motdepasse' | 'version') { super(code); this.code = code }
}

const objet = (o: unknown): o is Record<string, unknown> => typeof o === 'object' && o !== null && !Array.isArray(o)
const entier = (n: unknown, min: number, max: number) => Number.isInteger(n) && (n as number) >= min && (n as number) <= max
const numeroDeJour = (k: string) => /^[1-9]\d{0,2}$/.test(k) && +k <= 365

/** Vérifie une donnée venue du stockage ou d'un fichier, sans jamais la corriger en silence. */
export function verifier(d: unknown): Etat {
  if (!objet(d) || !entier(d.version, 1, 1e6)) throw new ErreurSauvegarde('illisible')
  if (d.version !== 1) throw new ErreurSauvegarde('version')
  const { jours, enCours, prieres, revisions, rappels, reglages } = d
  const bon =
    objet(jours) && Object.entries(jours).every(([k, j]) => numeroDeJour(k) && objet(j) && estJour(j.fait) && typeof j.courte === 'boolean' && entier(j.contenu, 1, 1e6)) &&
    (enCours === null || (objet(enCours) && entier(enCours.jour, 1, 365) && entier(enCours.etape, 0, 20) && estJour(enCours.debut))) &&
    objet(prieres) && Object.entries(prieres).every(([k, p]) => estJour(k) && Array.isArray(p) && p.length === 5 && p.every((b) => typeof b === 'boolean')) &&
    objet(revisions) && Object.entries(revisions).every(([k, r]) => /^\d{1,3}$/.test(k) && objet(r) && entier(r.palier, 0, PALIERS.length - 1) && estJour(r.prochaine)) &&
    (rappels === undefined || (objet(rappels) && Object.entries(rappels).every(([k, r]) => numeroDeJour(k) && objet(r) && entier(r.palier, 0, 3) && estJour(r.prochaine)))) &&
    objet(reglages) && ['auto', 'clair', 'sombre'].includes(reglages.theme as string) && ['husary', 'alafasy'].includes(reglages.recitateur as string) &&
    typeof d.accueilVu === 'boolean' && entier(d.seancesSauvees, 0, 365)
  if (!bon) throw new ErreurSauvegarde('illisible')
  return d as unknown as Etat
}

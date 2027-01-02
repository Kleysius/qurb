import { estJour, type JourISO } from './dates.ts'

/** `courte` : terminée autrefois en version courte, sans avoir vu ses questions. */
export interface LeconFaite { fait: JourISO; contenu: number; courte?: true }
/** Une leçon commencée. `etape` va de 1 à 5 ; à 5, les questions manquées (`fautes`) reviennent. `rang` : la place dans une pratique en plusieurs temps. */
export interface EnCours { etape: number; vu: JourISO; fautes?: number[]; rang?: number }
export interface Revision { palier: number; prochaine: JourISO }
/** `manques` : combien de fois de suite la question a été manquée. */
export interface Rappel extends Revision { manques?: number }
export interface Etat {
  version: 2
  lecons: Record<string, LeconFaite>
  enCours: Record<string, EnCours>
  /** La dernière leçon avancée ou terminée : le conseil part de là. */
  derniere?: number
  prieres: Record<JourISO, boolean[]>
  revisions: Record<string, Revision>
  /** Leçons passées déjà redemandées. */
  rappels: Record<string, Rappel>
  /** Le dernier jour où une question de révision a été posée. */
  rappelLe?: JourISO
  /** Ce qu'il garde, du plus ancien au plus récent : « lecon:3 ». Un genre inconnu vient d'une version plus récente : on le garde sans l'afficher. */
  favoris?: string[]
  reglages: { theme: 'auto' | 'clair' | 'sombre'; recitateur: 'husary' | 'alafasy' }
  accueilVu: boolean
  /** Nombre de leçons terminées lors de la dernière sauvegarde. */
  seancesSauvees: number
}
/** Ce qu'écrivait Qurb quand une leçon valait une journée. */
interface EtatV1 extends Pick<Etat, 'prieres' | 'revisions' | 'reglages' | 'accueilVu' | 'seancesSauvees'> {
  version: 1
  jours: Record<string, { fait: JourISO; courte: boolean; contenu: number }>
  enCours: null | { jour: number; etape: number; debut: JourISO }
  rappels?: Record<string, Revision>
}

export const PALIERS = [1, 3, 7, 14, 30, 60]

export const etatInitial = (): Etat => ({
  version: 2, lecons: {}, enCours: {}, prieres: {}, revisions: {}, rappels: {},
  reglages: { theme: 'auto', recitateur: 'husary' }, accueilVu: false, seancesSauvees: 0,
})

export class ErreurSauvegarde extends Error {
  code: 'illisible' | 'motdepasse' | 'version'
  constructor(code: 'illisible' | 'motdepasse' | 'version') { super(code); this.code = code }
}

const objet = (o: unknown): o is Record<string, unknown> => typeof o === 'object' && o !== null && !Array.isArray(o)
const entier = (n: unknown, min: number, max: number) => Number.isInteger(n) && (n as number) >= min && (n as number) <= max
const MAX = 9999
const numero = (k: string) => /^[1-9]\d{0,3}$/.test(k)
const tous = (o: unknown, bon: (k: string, v: Record<string, unknown>) => boolean) => objet(o) && Object.entries(o).every(([k, v]) => objet(v) && bon(k, v))

const communs = (d: Record<string, unknown>) =>
  objet(d.prieres) && Object.entries(d.prieres).every(([k, p]) => estJour(k) && Array.isArray(p) && p.length === 5 && p.every((b) => typeof b === 'boolean')) &&
  tous(d.revisions, (k, r) => /^\d{1,3}$/.test(k) && entier(r.palier, 0, PALIERS.length - 1) && estJour(r.prochaine)) &&
  objet(d.reglages) && ['auto', 'clair', 'sombre'].includes(d.reglages.theme as string) && ['husary', 'alafasy'].includes(d.reglages.recitateur as string) &&
  typeof d.accueilVu === 'boolean' && entier(d.seancesSauvees, 0, MAX)
const rappelsBons = (o: unknown) => tous(o, (k, r) => numero(k) && entier(r.palier, 0, 3) && estJour(r.prochaine) && (r.manques === undefined || entier(r.manques, 1, 1e6)))

const estV1 = (d: Record<string, unknown>) => communs(d) &&
  tous(d.jours, (k, j) => numero(k) && estJour(j.fait) && typeof j.courte === 'boolean' && entier(j.contenu, 1, 1e6)) &&
  (d.enCours === null || (objet(d.enCours) && entier(d.enCours.jour, 1, MAX) && entier(d.enCours.etape, 0, 20) && estJour(d.enCours.debut))) &&
  (d.rappels === undefined || rappelsBons(d.rappels))
const estV2 = (d: Record<string, unknown>) => communs(d) && rappelsBons(d.rappels) &&
  tous(d.lecons, (k, l) => numero(k) && estJour(l.fait) && entier(l.contenu, 1, 1e6) && (l.courte === undefined || l.courte === true)) &&
  tous(d.enCours, (k, c) => numero(k) && entier(c.etape, 1, 5) && estJour(c.vu) && (c.rang === undefined || entier(c.rang, 0, 99)) && (c.fautes === undefined || (Array.isArray(c.fautes) && c.fautes.every((i) => entier(i, 0, 99))))) &&
  (d.derniere === undefined || entier(d.derniere, 1, MAX)) && (d.rappelLe === undefined || estJour(d.rappelLe)) &&
  (d.favoris === undefined || (Array.isArray(d.favoris) && d.favoris.every((c) => typeof c === 'string' && /^[a-z]{1,20}:[\w:.-]{1,40}$/.test(c)) && new Set(d.favoris).size === d.favoris.length))

const parLecon = <A, B>(o: Record<string, A>, f: (x: A) => B) => Object.fromEntries(Object.entries(o).map(([k, x]) => [k, f(x)]))

/** Chaque journée faite devient une leçon terminée, avec sa date. Une séance encore à sa première étape n'a rien à reprendre. */
function convertir({ version: _, jours, enCours, rappels = {}, ...reste }: EtatV1): Etat {
  const c = enCours && enCours.etape > 0 && (!jours[enCours.jour] || jours[enCours.jour]!.courte) ? enCours : null
  return {
    ...reste, version: 2,
    lecons: parLecon(jours, ({ fait, contenu, courte }) => ({ fait, contenu, ...(courte && { courte }) })),
    enCours: c ? { [c.jour]: { etape: Math.min(c.etape, 4), vu: c.debut } } : {},
    ...(c && { derniere: c.jour }),
    /* Seule une réponse manquée laissait une journée au premier palier. */
    rappels: parLecon(rappels, (r) => (r.palier === 0 ? { ...r, manques: 1 } : r)),
  }
}

/** Vérifie une donnée venue du stockage ou d'un fichier, sans jamais la corriger en silence. Une donnée d'avant est convertie. */
export function verifier(d: unknown): Etat {
  if (!objet(d) || !entier(d.version, 1, 1e6)) throw new ErreurSauvegarde('illisible')
  if ((d.version as number) > 2) throw new ErreurSauvegarde('version')
  if (!(d.version === 1 ? estV1(d) : estV2(d))) throw new ErreurSauvegarde('illisible')
  return d.version === 1 ? convertir(d as unknown as EtatV1) : d as unknown as Etat
}

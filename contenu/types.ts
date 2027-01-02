/** Un verset, une courte suite de versets (`fin`), ou un hadith. */
export type Ref = { coran: [sourate: number, verset: number, fin?: number] } | { hadith: string }
export interface Question { q: string; choix: string[]; bonne: number; correction: string; source: Ref }
interface Exercice { titre: string; consigne: string }
export type Pratique = (Exercice & (
  | { type: 'memoriser' | 'reviser'; sourate: number; versets: number[] }
  | { type: 'prier'; positions: number[] }
  /** `deTete` : chaque geste est à retrouver avant d'être montré. */
  | { type: 'ablutions'; etapes: number[]; deTete?: true }
  /** Les étapes sont écrites dans le bon ordre ; l'écran les mélange. */
  | { type: 'ordonner'; etapes: string[]; source: Ref }
  /** Un moment au calme, un temps après l'autre. */
  | { type: 'moment'; temps: { titre: string; texte: string; appui: Ref }[] }
))
  /** Une suite de questions. Le titre précède leur numéro. */
  | { type: 'situations'; titre: string; questions: Question[] }
export interface Lecon {
  /** Identifiant gardé sur le téléphone, et place dans l'ordre conseillé. Jamais affiché. */
  n: number
  titre: string
  /** Augmente à chaque correction de fond : une leçon déjà lue le signale. */
  version: number
  resume: string
  /** Commentaire de Qurb. Chaque paragraphe désigne le texte qui le soutient. */
  commentaire: { texte: string; appui: Ref }[]
  lieu?: 'kaaba'
  source: Ref
  pratique: Pratique
  /** La leçon qui enseigne ce que la pratique demande de savoir. */
  avant?: number
  questions: [Question, Question]
  action: string
}
export type FigurePriere = 'takbir' | 'debout' | 'ruku' | 'droit' | 'sujud' | 'assis'
export type FigureAblution = 'repos' | 'mains' | 'bouche' | 'visage' | 'bras' | 'tete' | 'pieds'
export interface Parole { ar: string; phon: string; fr: string; source: Ref }
interface Pas { nom: string; geste: string; appuis: Ref[]; note?: string }
export interface Position extends Pas { figure: FigurePriere; paroles: Parole[] }
/** `fois` : combien de fois, quand le texte le dit. */
export interface Ablution extends Pas { figure: FigureAblution; fois?: number }

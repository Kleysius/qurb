export type Ref = { coran: [sourate: number, verset: number] } | { hadith: string }
export interface Question { q: string; choix: string[]; bonne: number; correction: string; source: Ref }
export type Pratique =
  | { type: 'memoriser'; titre: string; consigne: string; sourate: number; versets: number[] }
  | { type: 'reviser'; titre: string; consigne: string; sourate: number; versets: number[] }
  | { type: 'prier'; titre: string; consigne: string; positions: number[] }
export interface Jour {
  n: number
  titre: string
  /** Augmente à chaque correction de fond : une journée déjà lue le signale. */
  version: number
  resume: string
  /** Commentaire de Qurb. Chaque paragraphe désigne le texte qui le soutient. */
  lecon: { texte: string; appui: Ref }[]
  lieu?: 'kaaba'
  source: Ref
  pratique: Pratique
  questions: [Question, Question]
  action: string
}
export type Figure = 'takbir' | 'debout' | 'ruku' | 'droit' | 'sujud' | 'assis'
export interface Parole { ar: string; phon: string; fr: string; source: Ref }
export interface Position { nom: string; figure: Figure; geste: string; appuiGeste: Ref; paroles: Parole[]; note?: string }

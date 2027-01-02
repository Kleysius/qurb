/** Une rubrique de la bibliothèque. Elle n'existe qu'à partir de trois contenus. */
export interface Rubrique {
  id: 'bases' | 'priere' | 'coeur' | 'coran'
  nom: string
  sous: string
  /** Ses leçons, dans l'ordre conseillé. Chaque leçon a une seule rubrique. */
  lecons: number[]
  /** L'écran où vit la rubrique. */
  vers: string
}

/** Dans l'ordre conseillé : une rubrique finie, la première leçon de la suivante est proposée. */
export const RUBRIQUES: Rubrique[] = [
  { id: 'bases', nom: 'Les bases', sous: 'Allah, l’intention, les cinq piliers', lecons: [1, 2, 7], vers: 'apprendre/bases' },
  { id: 'priere', nom: 'La prière', sous: 'Se laver, se tenir, se prosterner', lecons: [5, 8, 9, 10, 11, 12, 13], vers: 'priere/lecons' },
  { id: 'coeur', nom: 'Le cœur', sous: 'Se rapprocher, revenir, se purifier', lecons: [4, 6, 14], vers: 'apprendre/coeur' },
  { id: 'coran', nom: 'Le Coran', sous: 'Lire, écouter, retenir', lecons: [3], vers: 'coran' },
]
export const rubrique = (id: string) => RUBRIQUES.find((r) => r.id === id)
export const rubriqueDe = (lecon: number) => RUBRIQUES.find((r) => r.lecons.includes(lecon))!
/** Ce que lit le conseil. */
export const ORDRE = RUBRIQUES.map((r) => r.lecons)

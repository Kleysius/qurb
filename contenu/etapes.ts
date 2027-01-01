/** Les douze étapes du parcours et leur nombre de jours : 365 en tout. */
export const ETAPES = [['Revenir', 31], ['Prier', 30], ['Coran', 30], ['Prophète', 31], ['Exemple', 30], ['Prophètes', 30], ['Le cœur', 31], ['Caractère', 30], ['Jeûne', 31], ['Invoquer', 30], ['Quotidien', 30], ['Continuer', 31]] as const
/** Lumières à montrer sur l'arche d'une étape : trente étoiles, puis la clef quand l'étape est finie. */
export const lumieres = (faits: number, etape: number) => {
  const avant = ETAPES.slice(0, etape).reduce((n, [, j]) => n + j, 0), ici = Math.max(0, faits - avant)
  return ici >= ETAPES[etape]![1] ? 31 : Math.min(ici, 30)
}

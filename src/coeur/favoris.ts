import type { Etat } from './etat.ts'

export const cleLecon = (n: number) => `lecon:${n}`
export const estFavori = (e: Etat, cle: string) => !!e.favoris?.includes(cle)

/** `oui` dit ce que l'on veut, pas « l'inverse » : deux fenêtres ne se contredisent pas. */
export const garderFavori = (e: Etat, cle: string, oui: boolean): Etat =>
  (oui === estFavori(e, cle) ? e : { ...e, favoris: oui ? [...(e.favoris ?? []), cle] : e.favoris!.filter((c) => c !== cle) })

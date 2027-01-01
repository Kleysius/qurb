import { createHash } from 'node:crypto'

/** Les six recueils demandés par le cahier des charges. */
const RECUEILS = [/bukh/i, /muslim/i, /d[aâ]w[uo]d/i, /tirmidh/i, /nass?[aâ]/i, /m[aâ]jah/i]
const sansAccents = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').replace(/[’'‘`]/g, '')

export const recueilAdmis = (attribution: string) => RECUEILS.some((r) => r.test(sansAccents(attribution)))

/** « Authentique » ou « Bon » selon HadeethEnc ; tout autre degré est exclu. */
export const degreAdmis = (degre: string) => /^(authentique|bon)\b/i.test(degre.trim()) && !/faible/i.test(degre)

export const empreinte = (texte: unknown) => createHash('sha256').update(JSON.stringify(texte)).digest('hex')

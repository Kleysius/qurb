/** Jour du calendrier local, « 2027-01-31 ». */
export type JourISO = string

const deux = (n: number) => String(n).padStart(2, '0')
export const jourLocal = (d = new Date()): JourISO => `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`

/* Les calculs passent par UTC : un jour y fait toujours 24 heures. */
const utc = (j: JourISO) => Date.parse(`${j}T00:00:00Z`)
export const ajouter = (j: JourISO, n: number): JourISO => new Date(utc(j) + n * 864e5).toISOString().slice(0, 10)
/** Nombre de jours de `a` à `b`. */
export const ecart = (a: JourISO, b: JourISO) => Math.round((utc(b) - utc(a)) / 864e5)
export const estJour = (j: unknown): j is JourISO => typeof j === 'string' && /^\d{4}-\d\d-\d\d$/.test(j) && !Number.isNaN(utc(j)) && ajouter(j, 0) === j

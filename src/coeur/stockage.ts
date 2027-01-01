import { etatInitial, verifier, type Etat } from './etat.ts'

const MAGASIN = 'qurb'
const CLE = 'etat'
let base: Promise<IDBDatabase | null> | undefined
let memoire = etatInitial()
let durable = true

const ouvrir = () =>
  (base ??= new Promise<IDBDatabase | null>((ok) => {
    const secours = () => { durable = false; ok(null) }
    try {
      const r = indexedDB.open('qurb', 1)
      r.onupgradeneeded = () => r.result.createObjectStore(MAGASIN)
      r.onsuccess = () => {
        /* iOS ferme parfois la base en arrière-plan : on la rouvrira. */
        r.result.onclose = () => { base = undefined }
        r.result.onversionchange = () => { r.result.close(); base = undefined }
        ok(r.result)
      }
      r.onerror = r.onblocked = secours
    } catch { secours() }
  }))

/** Faux quand le navigateur refuse le stockage : rien ne survivra à la fermeture. */
export const stockageDurable = () => durable

/** Lecture, calcul et écriture dans une seule transaction : deux fenêtres ne s'effacent pas. */
async function transaction(f?: (e: Etat) => Etat): Promise<Etat> {
  const b = await ouvrir()
  if (!b) return (memoire = f ? f(memoire) : memoire)
  const executer = (b: IDBDatabase) => new Promise<Etat>((ok, ko) => {
    const t = b.transaction(MAGASIN, f ? 'readwrite' : 'readonly')
    const m = t.objectStore(MAGASIN), r = m.get(CLE)
    let e: Etat, erreur: unknown
    r.onsuccess = () => {
      try {
        e = r.result === undefined ? etatInitial() : verifier(r.result)
        if (f) { e = f(e); m.put(e, CLE) }
      } catch (x) { erreur = x; t.abort() }
    }
    t.oncomplete = () => ok(e)
    t.onabort = t.onerror = () => ko(erreur ?? t.error)
  })
  try { return await executer(b) } catch (x) {
    if (!(x instanceof DOMException) || x.name !== 'InvalidStateError') throw x
    base = undefined
    const n = await ouvrir()
    if (!n) throw x
    return executer(n)
  }
}

export const lire = () => transaction()
export const modifier = (f: (e: Etat) => Etat) => transaction(f)
/** Remplace tout, même des données devenues illisibles. Réservé à une restauration choisie. */
export async function remplacer(e: Etat): Promise<Etat> {
  const b = await ouvrir()
  if (!b) return (memoire = e)
  return new Promise((ok, ko) => {
    const t = b.transaction(MAGASIN, 'readwrite')
    t.objectStore(MAGASIN).put(e, CLE)
    t.oncomplete = () => ok(e)
    t.onabort = t.onerror = () => ko(t.error)
  })
}
/** Demande au système de ne pas effacer les données de lui-même. */
export const demanderPersistance = async () => { try { return (await navigator.storage?.persist?.()) ?? false } catch { return false } }

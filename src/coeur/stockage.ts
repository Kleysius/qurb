import { etatInitial, verifier, type Etat } from './etat.ts'

const MAGASIN = 'qurb'
const CLE = 'etat'
/** Les données d'avant la version 2, gardées telles quelles à la première écriture, puis jamais remplacées. */
const CLE_V1 = 'etat-v1'
const TEMOIN = 'qurb-ouvert'
const PAUSES = [0, 150, 600]
let base: Promise<IDBDatabase | null> | undefined
let memoire = etatInitial()
let durable = true
let ouverte = false

const essayer = () => new Promise<IDBDatabase>((ok, ko) => {
  const r = indexedDB.open('qurb', 1)
  r.onupgradeneeded = () => r.result.createObjectStore(MAGASIN)
  r.onsuccess = () => {
    /* iOS ferme parfois la base en arrière-plan : on la rouvrira. */
    r.result.onclose = () => { base = undefined }
    r.result.onversionchange = () => { r.result.close(); base = undefined }
    ok(r.result)
  }
  r.onerror = () => ko(r.error)
  r.onblocked = () => ko(new Error('base occupée'))
})

/* Le témoin dit que la base s'est déjà ouverte ici : un échec est alors une panne, pas un premier jour. */
const dejaOuverte = () => { try { return localStorage.getItem(TEMOIN) !== null } catch { return false } }
const temoigner = () => { try { localStorage.setItem(TEMOIN, '1') } catch { /* stockage refusé */ } }

async function chercher(): Promise<IDBDatabase | null> {
  let echec: unknown
  for (const pause of PAUSES) {
    if (pause) await new Promise((ok) => setTimeout(ok, pause))
    try { const b = await essayer(); temoigner(); ouverte = true; return b } catch (x) { echec = x }
  }
  if (ouverte || dejaOuverte()) throw echec
  durable = false
  return null
}
/** Un échec n'est jamais retenu : la demande suivante réessaie. */
const ouvrir = () => (base ??= chercher().catch((x) => { base = undefined; throw x }))

/** Faux quand le navigateur refuse le stockage : rien ne survivra à la fermeture. */
export const stockageDurable = () => durable

const COUPEE = ['InvalidStateError', 'UnknownError']
/** Exécute sur la base, en la rouvrant une fois si le système l'a coupée. */
async function surBase(executer: (b: IDBDatabase) => Promise<Etat>, enMemoire: () => Etat): Promise<Etat> {
  const b = await ouvrir()
  if (!b) return enMemoire()
  try { return await executer(b) } catch (x) {
    if (!(x instanceof DOMException) || !COUPEE.includes(x.name)) throw x
    base = undefined
    const n = await ouvrir()
    if (!n) throw x
    return executer(n)
  }
}

/** Lecture, calcul et écriture dans une seule transaction : deux fenêtres ne s'effacent pas. */
const transaction = (f?: (e: Etat) => Etat) => surBase((b) => new Promise<Etat>((ok, ko) => {
  const t = b.transaction(MAGASIN, f ? 'readwrite' : 'readonly')
  const m = t.objectStore(MAGASIN), r = m.get(CLE)
  let e: Etat, erreur: unknown
  r.onsuccess = () => {
    try {
      e = r.result === undefined ? etatInitial() : verifier(r.result)
      if (!f) return
      e = f(e)
      if (r.result?.version === 1) { const g = m.get(CLE_V1); g.onsuccess = () => { if (g.result === undefined) m.put(r.result, CLE_V1) } }
      m.put(e, CLE)
    } catch (x) { erreur = x; t.abort() }
  }
  t.oncomplete = () => ok(e)
  t.onabort = () => ko(erreur ?? t.error)
}), () => (memoire = f ? f(memoire) : memoire))

export const lire = () => transaction()
export const modifier = (f: (e: Etat) => Etat) => transaction(f)
/** Remplace tout, même des données devenues illisibles. Réservé à une restauration choisie. */
export const remplacer = (e: Etat) => surBase((b) => new Promise<Etat>((ok, ko) => {
  const t = b.transaction(MAGASIN, 'readwrite')
  t.objectStore(MAGASIN).put(e, CLE)
  t.oncomplete = () => ok(e)
  t.onabort = () => ko(t.error)
}), () => (memoire = e))
/** Demande au système de ne pas effacer les données de lui-même. */
export const demanderPersistance = async () => { try { return (await navigator.storage?.persist?.()) ?? false } catch { return false } }

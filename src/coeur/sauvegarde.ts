import { ErreurSauvegarde, verifier, type Etat } from './etat.ts'

const TOURS = 600_000
interface Fichier { application: 'qurb'; format: 1; donnees?: unknown; chiffre?: { sel: string; iv: string; texte: string } }

const b64 = (o: Uint8Array) => { let s = ''; for (const x of o) s += String.fromCharCode(x); return btoa(s) }
const deB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))

async function cle(motDePasse: string, sel: Uint8Array<ArrayBuffer>) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(motDePasse.normalize('NFC')), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: sel, iterations: TOURS }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])
}

export async function exporter(e: Etat, motDePasse?: string): Promise<string> {
  const f: Fichier = { application: 'qurb', format: 1 }
  if (!motDePasse) f.donnees = e
  else {
    const sel = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12))
    const texte = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await cle(motDePasse, sel), new TextEncoder().encode(JSON.stringify(e)))
    f.chiffre = { sel: b64(sel), iv: b64(iv), texte: b64(new Uint8Array(texte)) }
  }
  return JSON.stringify(f)
}

function ouvrir(texte: string): Fichier {
  let f: Fichier
  try { f = JSON.parse(texte) } catch { throw new ErreurSauvegarde('illisible') }
  if (f?.application !== 'qurb') throw new ErreurSauvegarde('illisible')
  if (f.format !== 1) throw new ErreurSauvegarde(Number(f.format) > 1 ? 'version' : 'illisible')
  return f
}

export const estProtegee = (texte: string) => !!ouvrir(texte).chiffre

export async function importer(texte: string, motDePasse?: string): Promise<Etat> {
  const f = ouvrir(texte)
  if (!f.chiffre) return verifier(f.donnees)
  if (!motDePasse) throw new ErreurSauvegarde('motdepasse')
  let sel, iv, corps
  try { sel = deB64(f.chiffre.sel); iv = deB64(f.chiffre.iv); corps = deB64(f.chiffre.texte) } catch { throw new ErreurSauvegarde('illisible') }
  let clair: string
  try { clair = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await cle(motDePasse, sel), corps)) } catch { throw new ErreurSauvegarde('motdepasse') }
  return verifier(JSON.parse(clair))
}

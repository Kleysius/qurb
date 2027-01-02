import { createContext, useContext, useEffect, useState } from 'react'
import { jourLocal, type JourISO } from '../coeur/dates.ts'
import type { Etat } from '../coeur/etat.ts'

export interface Appli {
  etat: Etat
  /** Vrai si c'est enregistré. Sinon le refus est déjà dit à l'écran. */
  changer(f: (e: Etat) => Etat): Promise<boolean>
  /** Après une restauration : l'état écrit devient l'état affiché. */
  poser(e: Etat): void
  auj: JourISO
  sombre: boolean
  dire(message: string): void
  /** L'écran resté sous une leçon ou un lieu : c'est là qu'on revient en fermant. */
  retour: string
}
const Contexte = createContext<Appli | null>(null)
export const FournirAppli = Contexte.Provider
export const useAppli = () => useContext(Contexte)!

/* ---------- Navigation par fragment ---------- */
const chemin = () => location.hash.replace(/^#\/?/, '')
export function useChemin() {
  const [c, poser] = useState(chemin)
  useEffect(() => {
    const f = () => poser(chemin())
    addEventListener('hashchange', f)
    /* L'adresse a pu changer entre le premier affichage et cette écoute. */
    f()
    return () => removeEventListener('hashchange', f)
  }, [])
  return c
}
let origine: HTMLElement | null = null
/** À la fermeture d'un écran posé au-dessus, le clavier revient là d'où il était parti. */
export const revenirAuDepart = (sinon: HTMLElement | null) => { (origine?.isConnected && origine !== document.body ? origine : sinon)?.focus({ preventScroll: true }); origine = null }
/** `remplacer` évite d'empiler des écrans déjà quittés derrière le bouton retour. */
export const aller = (c: string, remplacer = false) => { if (!remplacer) origine = document.activeElement as HTMLElement | null; if (remplacer) location.replace(`#/${c}`); else location.hash = `/${c}` }

/** La date est relue à chaque retour dans l'application : elle peut rester ouverte des jours. */
export function useAujourdhui(auRetour: () => void): JourISO {
  const [auj, poser] = useState(() => jourLocal())
  useEffect(() => {
    const f = () => { if (!document.hidden) { poser(jourLocal()); auRetour() } }
    document.addEventListener('visibilitychange', f)
    addEventListener('pageshow', f)
    const minuterie = setInterval(() => poser(jourLocal()), 60_000)
    return () => { document.removeEventListener('visibilitychange', f); removeEventListener('pageshow', f); clearInterval(minuterie) }
  }, [])
  return auj
}

export function useSombre(theme: Etat['reglages']['theme']) {
  const [systeme, poser] = useState(() => matchMedia('(prefers-color-scheme:dark)').matches)
  useEffect(() => {
    const m = matchMedia('(prefers-color-scheme:dark)'), f = () => poser(m.matches)
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  const sombre = theme === 'auto' ? systeme : theme === 'sombre'
  useEffect(() => { document.documentElement.dataset.look = sombre ? 'dark' : 'light' }, [sombre])
  return sombre
}
export const installee = () => matchMedia('(display-mode:standalone)').matches || (navigator as { standalone?: boolean }).standalone === true

export function useEchap(f: () => void) {
  useEffect(() => {
    const t = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) f() }
    addEventListener('keydown', t)
    return () => removeEventListener('keydown', t)
  }, [])
}

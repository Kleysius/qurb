import { createContext, useContext, useEffect, useState } from 'react'
import { jourLocal, type JourISO } from '../coeur/dates.ts'
import type { Etat } from '../coeur/etat.ts'

export interface Appli {
  etat: Etat
  changer(f: (e: Etat) => Etat): Promise<void>
  /** Après une restauration : l'état écrit devient l'état affiché. */
  poser(e: Etat): void
  auj: JourISO
  sombre: boolean
  dire(message: string): void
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
    return () => removeEventListener('hashchange', f)
  }, [])
  return c
}
/** `remplacer` évite d'empiler des écrans déjà quittés derrière le bouton retour. */
export const aller = (c: string, remplacer = false) => { if (remplacer) location.replace(`#/${c}`); else location.hash = `/${c}` }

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

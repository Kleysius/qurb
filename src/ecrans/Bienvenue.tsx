import { useEffect, useRef, useState } from 'react'
import { demanderPersistance } from '../coeur/stockage.ts'
import { installee, useAppli } from '../ui/app.tsx'
import { ChoixTheme, Limites } from './Moi.tsx'

interface Invite extends Event { prompt(): Promise<unknown> }
let invite: Invite | null = null
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); invite = e as Invite })
const iOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

function Installer() {
  const [pret, poser] = useState(!!invite)
  useEffect(() => { const f = () => poser(true); addEventListener('beforeinstallprompt', f); return () => removeEventListener('beforeinstallprompt', f) }, [])
  return (
    <>
      <h1>Garde-la sur ton téléphone</h1>
      {iOS() ? <ol className="pas"><li>Dans Safari, touche le bouton Partager.</li><li>Choisis « Sur l'écran d'accueil ».</li><li>Ouvre Qurb depuis sa nouvelle icône.</li></ol>
        : pret ? <button className="btn line" onClick={() => void invite?.prompt()}>Installer Qurb</button>
          : <ol className="pas"><li>Ouvre le menu du navigateur.</li><li>Choisis « Installer » ou « Ajouter à l'écran d'accueil ».</li><li>Ouvre Qurb depuis sa nouvelle icône.</li></ol>}
      <p>Fais-le avant de commencer : ce que tu ferais ici ne suivrait pas toujours dans l'application installée.</p>
    </>
  )
}

export function Bienvenue() {
  const { changer } = useAppli()
  const [pages] = useState(() => (installee() ? ['nom', 'limites'] : ['nom', 'installer', 'limites']))
  const [i, aller] = useState(0)
  const page = pages[i]
  const ecran = useRef<HTMLElement>(null)
  useEffect(() => { if (i) ecran.current?.focus() }, [i])
  const suite = () => {
    if (i < pages.length - 1) return aller(i + 1)
    void demanderPersistance()
    void changer((e) => ({ ...e, accueilVu: true }))
  }
  return (
    <main className={`bienvenue page-${page}`} key={page} ref={ecran} tabIndex={-1} aria-label="Bienvenue">
      {page === 'nom' && <><p className="mot" lang="ar">قُرب</p><h1>Qurb, la proximité</h1><p className="voeu">L'objectif n'est pas de terminer un programme, mais de se rapprocher d'Allah chaque jour, tout au long de sa vie.</p><p>Des leçons à ouvrir quand tu en as envie, cinq minutes ou une heure. Chacune allume une lumière.</p></>}
      {page === 'installer' && <Installer />}
      {page === 'limites' && <><h1>Ce que tu vas lire</h1><Limites /><ChoixTheme /></>}
      <button className="btn or" onClick={suite}>{page === 'limites' ? "J'ai compris, entrer" : page === 'installer' ? 'Continuer' : 'Commencer'}</button>
    </main>
  )
}

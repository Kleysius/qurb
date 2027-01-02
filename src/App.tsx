import { useCallback, useEffect, useRef, useState } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { LECONS } from '../contenu/lecons.ts'
import { ErreurSauvegarde, etatInitial, type Etat } from './coeur/etat.ts'
import { ORDRE } from '../contenu/rubriques.ts'
import { conseil, nombreFaits } from './coeur/progression.ts'
import { lire, modifier, remplacer } from './coeur/stockage.ts'
import { Accueil } from './ecrans/Accueil.tsx'
import { Apprendre } from './ecrans/Apprendre.tsx'
import { Bienvenue } from './ecrans/Bienvenue.tsx'
import { Coran } from './ecrans/Coran.tsx'
import { Kaaba } from './ecrans/Kaaba.tsx'
import { Medine } from './ecrans/Medine.tsx'
import { Moi } from './ecrans/Moi.tsx'
import { Priere, type PagePriere } from './ecrans/Priere.tsx'
import { Seance } from './ecrans/Seance.tsx'
import { Scene } from './scenes/Scene.tsx'
import { salle, type Salle } from './scenes/salle.ts'
import { aller, FournirAppli, revenirAuDepart, useAujourdhui, useChemin, useSombre, type Appli } from './ui/app.tsx'
import { Arche, Degrades, ICONES } from './ui/ornements.tsx'
import { Restaurer } from './ui/Sauvegarde.tsx'

const ONGLETS = [['', 'Accueil', ICONES.accueil], ['apprendre', 'Apprendre', ICONES.apprendre], ['priere', 'Prière', ICONES.priere], ['coran', 'Coran', ICONES.coran], ['moi', 'Moi', ICONES.moi]] as const

/** Données illisibles : on ne les efface jamais sans que ce soit choisi. */
function Panne({ code, surFait }: { code: string; surFait(e: Etat): void }) {
  const [sur, confirmer] = useState(false)
  const [refus, refuser] = useState(false)
  const effacer = async () => { refuser(false); try { surFait(await remplacer(etatInitial())) } catch { refuser(true) } }
  return (
    <main className="panne">
      <h1>Ta progression ne s'ouvre pas</h1>
      <p>{code === 'version' ? "Elle a été enregistrée par une version plus récente de Qurb. Ferme l'application, rouvre-la avec du réseau, puis réessaie." : "Les données gardées sur ce téléphone sont abîmées ou inaccessibles. Rien n'a été effacé."}</p>
      <button className="btn" onClick={() => location.reload()}>Réessayer</button>
      <Restaurer actuels={null} surFait={surFait}>Restaurer une sauvegarde</Restaurer>
      {code !== 'version' && (sur
        ? <button className="btn line" onClick={() => void effacer()}>Oui, tout effacer et repartir de zéro</button>
        : <button className="lien" onClick={() => confirmer(true)}>Repartir de zéro</button>)}
      <p role="alert" className="erreur">{refus && 'Ton téléphone a refusé. Rien n’a été modifié. Réessaie dans un instant.'}</p>
    </main>
  )
}

export function App() {
  const [etat, poser] = useState<Etat | null>(null)
  const [panne, signaler] = useState('')
  const [message, dire] = useState('')
  const [cine, filmer] = useState<'' | 'longue' | 'breve'>('')
  const [hall, tenir] = useState<Salle | null>(null)
  const [enHaut, monter] = useState(true)
  const vue = useRef<HTMLDivElement>(null), fond = useRef<HTMLDivElement>(null)
  const chemin = useChemin()
  const charge = useRef(false)
  const charger = useCallback(() => { lire().then((e) => { charge.current = true; poser(e); signaler('') }, (e) => {
    /* Au retour dans l'application, une base indisponible un instant ne chasse pas l'écran ouvert. */
    if (e instanceof ErreurSauvegarde) signaler(e.code); else if (!charge.current) signaler('illisible')
  }) }, [])
  useEffect(charger, [])
  const auj = useAujourdhui(charger)
  const sombre = useSombre(etat?.reglages.theme ?? 'auto')
  const { needRefresh: [nouvelle], updateServiceWorker } = useRegisterSW()

  const [page, numero] = chemin.split('/')
  const n = page === 'seance' ? Number(numero) : 0
  const existe = !!LECONS[n - 1]
  const dessus = (page === 'seance' && existe) || page === 'kaaba' || page === 'medine'
  /* Une leçon ou un lieu s'ouvre par-dessus l'écran d'où l'on vient, qui ne bouge pas. */
  const dessous = useRef('')
  if (!dessus) dessous.current = chemin
  const retour = dessous.current, [o = '', a1, a2] = retour.split('/')
  const onglet = ONGLETS.some(([c]) => c === o) ? o : ''
  const salleVisible = !dessus && onglet === '' && enHaut

  useEffect(() => { if (etat?.accueilVu && page === 'seance' && !existe) aller('', true) }, [etat, page, existe])
  useEffect(() => { filmer(''); dire('') }, [chemin])
  const etaitDessus = useRef(false)
  useEffect(() => { if (etaitDessus.current && !dessus) revenirAuDepart(vue.current); etaitDessus.current = dessus }, [dessus])
  useEffect(() => { vue.current?.scrollTo(0, 0); monter(true); if (fond.current) fond.current.style.transform = '' }, [onglet])
  useEffect(() => { if (!message) return; const m = setTimeout(() => dire(''), 5000); return () => clearTimeout(m) }, [message])
  /* L'étoile de la prochaine leçon palpite, tant qu'il en reste une. */
  const faits = etat ? nombreFaits(etat) : 0, prochain = etat && conseil(etat, ORDRE) ? faits : -1
  useEffect(() => { hall?.regler({ faits, prochain, nuit: sombre }) }, [hall, faits, prochain, sombre])
  useEffect(() => { if (hall && salleVisible && etat) hall.entree() }, [hall, salleVisible && !!etat, onglet])
  useEffect(() => { if (cine) hall?.fin(faits - 1, cine === 'breve') }, [cine, hall])

  if (panne) return <div className="app"><Panne code={panne} surFait={(e) => { charge.current = true; poser(e); signaler('') }} /></div>
  if (!etat) return <div className="app" />

  const appli: Appli = { etat, auj, sombre, dire, poser, retour, changer: async (f) => { try { poser(await modifier(f)); return true } catch { dire('Ton téléphone a refusé l’enregistrement. Réessaie dans un instant.'); return false } } }
  return (
    <FournirAppli value={appli}>
      <Degrades />
      <div className={`app ${salleVisible || cine || !etat.accueilVu ? 'hall' : ''} ${cine && `cine ${cine}`}`}>
        <div className="fond" ref={fond}><Scene className="toile" creer={salle} surScene={tenir} marche={salleVisible || !!cine} repli={<div className="repli-salle"><Arche faits={faits} sombre={sombre} /></div>} /></div>
        {!etat.accueilVu ? <Bienvenue /> : <>
          <main className="view" ref={vue} tabIndex={-1} inert={dessus} onScroll={(e) => { if (onglet) return; const y = e.currentTarget.scrollTop; if (fond.current) fond.current.style.transform = `translateY(${-y * 0.45}px)`; monter(y < e.currentTarget.clientHeight) }}>
            {onglet === '' && <Accueil />}
            {onglet === 'apprendre' && <Apprendre id={a1} marche={!dessus} />}
            {onglet === 'priere' && <Priere page={`priere${a1 === 'lecons' || a1 === 'ablutions' ? `/${a1}` : ''}` as PagePriere} marche={!dessus} />}
            {onglet === 'coran' && <Coran n={Number(a1 ?? 1)} memoire={a2 === 'memoriser'} marche={!dessus} />}
            {onglet === 'moi' && <Moi />}
          </main>
          <nav className="tabs" aria-label="Onglets" inert={dessus}>{ONGLETS.map(([c, nom, Icone]) => <a key={c} href={`#/${c}`} aria-current={c === onglet ? 'page' : undefined}><Icone />{nom}</a>)}</nav>
          {page === 'seance' && existe && <Seance key={n} n={n} surFin={(breve) => filmer(breve ? 'breve' : 'longue')} />}
          {page === 'kaaba' && <Kaaba />}
          {page === 'medine' && <Medine />}
        </>}
        {nouvelle && !dessus && etat.accueilVu && <div className="toast maj" role="status"><span>Une nouvelle version de Qurb est prête.</span><button onClick={() => void updateServiceWorker(true)}>Mettre à jour</button></div>}
        {message && <p className="toast" role="status">{message}</p>}
      </div>
    </FournirAppli>
  )
}

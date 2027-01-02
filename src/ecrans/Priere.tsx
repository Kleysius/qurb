import { useEffect, useLayoutEffect, useRef } from 'react'
import { ABLUTIONS } from '../../contenu/ablutions.ts'
import { POSITIONS } from '../../contenu/priere.ts'
import { rubrique } from '../../contenu/rubriques.ts'
import { useAppli } from '../ui/app.tsx'
import { GrandeArche } from '../ui/Arches.tsx'
import { Gestes, useParcours } from '../ui/Gestes.tsx'
import { allumees, Lecons } from '../ui/Lecons.tsx'

const PAGES = [['priere/lecons', 'Leçons'], ['priere/ablutions', 'Les ablutions'], ['priere', "Une rak'a"]] as const
/** Les leçons, puis deux suites de gestes, l'une avant l'autre : se laver, prier. */
export type PagePriere = (typeof PAGES)[number][0]
/** Une seule ligne, qui défile en grand texte : elle ne doit pas cacher le geste. */
function Choix({ page }: { page: PagePriere }) {
  const rangee = useRef<HTMLElement>(null)
  /* En arrivant, la page choisie est visible. Seule la rangée bouge, jamais l'écran. */
  useLayoutEffect(() => { const r = rangee.current!, a = r.querySelector<HTMLElement>('[aria-current]')!; r.scrollLeft = a.offsetLeft + a.offsetWidth - r.offsetLeft - r.clientWidth + 4 }, [])
  return <nav className="choix" aria-label="La prière" ref={rangee}>{PAGES.map(([c, nom]) => <a key={c} href={`#/${c}`} aria-current={c === page ? 'page' : undefined}>{nom}</a>)}</nav>
}

function LeconsDePriere({ marche }: { marche: boolean }) {
  const { etat } = useAppli()
  const r = rubrique('priere')!
  return (
    <div className="apprendre">
      <header><Choix page="priere/lecons" /></header>
      <div className="une"><GrandeArche id={r.id} faits={allumees(etat, r)} marche={marche}><h1>{r.nom}</h1><small>{r.sous}</small></GrandeArche></div>
      <section className="block" aria-label="Leçons"><Lecons liste={r.lecons} /></section>
      <div className="end" />
    </div>
  )
}

function LesGestes({ page }: { page: 'priere' | 'priere/ablutions' }) {
  const etapes = page === 'priere' ? POSITIONS : ABLUTIONS
  return <div className="priere"><Gestes etapes={etapes} parcours={useParcours(etapes.length)} guide titre={<Choix page={page} />} /></div>
}

export function Priere({ page, marche }: { page: PagePriere; marche: boolean }) {
  /* D'une page à l'autre, on repart du haut et l'onglet choisi garde le clavier. */
  const vue = useRef(page)
  useEffect(() => {
    if (vue.current === page) return
    vue.current = page
    const v = document.querySelector('.view')
    v?.scrollTo(0, 0); v?.querySelector<HTMLElement>('.choix [aria-current]')?.focus({ preventScroll: true })
  }, [page])
  /* Sous une leçon, la figure en 3D rend sa place ; la liste, elle, garde sa hauteur. */
  return page === 'priere/lecons' ? <LeconsDePriere marche={marche} /> : marche ? <LesGestes key={page} page={page} /> : null
}

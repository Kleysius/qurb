import { useLayoutEffect, useRef, useState } from 'react'
import { RUBRIQUES, type Rubrique } from '../../contenu/rubriques.ts'
import kaaba from '../lieux/kaaba.webp'
import medine from '../lieux/medine.webp'
import type { ScenePaysage } from '../scenes/paysage.ts'
import { aller, useAppli } from '../ui/app.tsx'
import { ArcheImage, GrandeArche, PetiteArche } from '../ui/Arches.tsx'
import { allumees, Lecons } from '../ui/Lecons.tsx'
import { ICONES } from '../ui/ornements.tsx'

const [UNE, ...AUTRES] = RUBRIQUES as [Rubrique, ...Rubrique[]]
const LIEUX = [['kaaba', 'La Kaaba', kaaba], ['medine', 'Médine', medine]] as const

/** La galerie, ou une de ses rubriques. La grande arche reste en place et change de paysage. */
export function Apprendre({ id, marche }: { id: string | undefined; marche: boolean }) {
  const { etat } = useAppli()
  const ouverte = RUBRIQUES.find((r) => r.vers === `apprendre/${id}`), r = ouverte ?? UNE
  const [scene, poser] = useState<ScenePaysage | null>(null)
  const page = useRef<HTMLDivElement>(null)
  /* En entrant, le clavier va au titre ; en revenant, à l'arche quittée, à la hauteur où elle était. */
  const avant = useRef({ ouverte, haut: 0 })
  useLayoutEffect(() => {
    const a = avant.current, vue = page.current!.closest('.view')
    if (a.ouverte === ouverte) return
    avant.current = { ouverte, haut: ouverte && !a.ouverte ? vue?.scrollTop ?? 0 : a.haut }
    vue?.scrollTo(0, ouverte ? 0 : a.haut)
    page.current!.querySelector<HTMLElement>(ouverte ? 'h1' : `[href="#/${a.ouverte!.vers}"]`)?.focus({ preventScroll: true })
  }, [ouverte])
  /* Le lien suivi depuis l'accueil a disparu avec lui : le clavier repart du titre.
     Safari donne alors le focus à la page entière, les autres à rien. */
  useLayoutEffect(() => { if (!document.activeElement?.matches('a')) page.current!.querySelector('h1')!.focus({ preventScroll: true }) }, [])
  return (
    <div className="apprendre" ref={page}>
      <header>{ouverte ? <a className="revenir" href="#/apprendre"><ICONES.retour />Toutes les rubriques</a> : <h1 tabIndex={-1}>Apprendre</h1>}</header>
      <div className="une">
        <GrandeArche id={r.id} faits={allumees(etat, r)} marche={marche} surPrete={poser}>
          {ouverte ? <h1 tabIndex={-1}>{r.nom}</h1> : <b>{r.nom}</b>}<small>{r.sous}</small>
        </GrandeArche>
        {!ouverte && <a href={`#/${r.vers}`} aria-label={`${r.nom} : ${r.sous}`} />}
      </div>
      {ouverte ? <section className="block" aria-label="Leçons"><Lecons liste={r.lecons} /></section> : <>
        <nav className="niches" aria-label="Autres rubriques">{AUTRES.map((a) => <a key={a.id} href={`#/${a.vers}`}><PetiteArche id={a.id} faits={allumees(etat, a)} scene={scene} /><b>{a.nom}</b></a>)}</nav>
        <section className="lieux"><h2>Les lieux saints</h2><p className="note">À visiter en trois dimensions.</p>
          <div className="niches">{LIEUX.map(([c, nom, src]) => <button key={c} onClick={() => aller(c)}><ArcheImage src={src} /><b>{nom}</b></button>)}</div>
        </section>
      </>}
      <div className="end" />
    </div>
  )
}

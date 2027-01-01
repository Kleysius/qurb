import { useEffect, useRef, useState } from 'react'
import { AVERTISSEMENT, POSITIONS } from '../../contenu/priere.ts'
import type { Figure, Position } from '../../contenu/types.ts'
import { figure, POSES, type SceneFigure } from '../scenes/figure.ts'
import { Scene, type EtatScene } from '../scenes/Scene.tsx'
import { useAppli } from './app.tsx'
import { Etoile } from './ornements.tsx'
import { Feuille, Phon, Sources } from './Source.tsx'

/** Silhouette fixe, tirée des mêmes points que la figure en 3D. */
export function Silhouette({ f }: { f: Figure }) {
  const p = POSES[f], q = (i: number) => `${(p[i * 3]! * 100).toFixed(1)} ${(-p[i * 3 + 1]! * 100).toFixed(1)}`
  const [t, c, b] = [0, 1, 2]
  const ligne = (w: number, ...k: number[]) => <path d={`M${k.map(q).join('L')}`} strokeWidth={w} />
  return (
    <svg className="silhouette" viewBox="-90 -185 190 200" aria-hidden="true">
      <path className="sol" d="M-80 4H92" strokeWidth="2" />
      {ligne(30, c, b)}{ligne(22, b, 4, 6)}{ligne(14, c, 8, 10, 12)}
      <circle cx={(p[t * 3]! * 100).toFixed(1)} cy={(-p[1]! * 100).toFixed(1)} r="12" />
    </svg>
  )
}

export const Avertissement = () => <aside className="avis"><h3>{AVERTISSEMENT.titre}</h3><p>{AVERTISSEMENT.texte}</p></aside>

/** Ce qui éclaire sans servir pendant le geste : nuances, références, lecture de la phonétique. */
function Precisions({ p, surOuvre }: { p: Position; surOuvre(): void }) {
  const [ouvert, ouvrir] = useState(false)
  return (
    <>
      <button className="lien" onClick={() => { surOuvre(); ouvrir(true) }}>Précisions et sources</button>
      {ouvert && (
        <Feuille titre={p.nom} fermer={() => ouvrir(false)}>
          {p.note && <p>{p.note}</p>}
          <Sources intro="Le geste" refs={p.appuis} /><Sources intro="Les paroles" refs={p.paroles.map((x) => x.source)} />
          <p className="note">Les voyelles des paroles sont notées pour t'aider à lire. La phonétique est approximative : h, s, d et dh y notent chacun deux lettres arabes.</p>
        </Feuille>
      )}
    </>
  )
}

/** La position montrée, et l'enchaînement automatique. `tout` : la dernière a été vue au moins une fois. */
export function useParcours(n: number) {
  const [i, aller] = useState(0)
  const [suite, enchainer] = useState(false)
  const [fini, voir] = useState(false)
  /* Lu dès le premier affichage de la dernière position : le bouton ne montre jamais l'ancien libellé. */
  const tout = fini || i === n - 1
  const fin = useRef(0)
  useEffect(() => { if (tout) { voir(true); fin.current = performance.now() } }, [tout])
  useEffect(() => {
    if (!suite) return
    const m = setInterval(() => aller((k) => (k + 1) % n), 4200)
    return () => clearInterval(m)
  }, [suite, n])
  /* Le bouton du bas vient de changer de rôle : un double appui ne doit pas sauter la dernière position. */
  const arrive = () => performance.now() - fin.current < 500
  return { i, suite, tout, arrive, enchainer, vers: (k: number) => { enchainer(false); aller((k + n) % n) } }
}
export type Parcours = ReturnType<typeof useParcours>

/** `guide` : la page porte ses propres boutons. En séance, celui du bas fait avancer, pour n'en avoir qu'un. */
export function Gestes({ positions, titre, parcours, guide }: { positions: number[]; titre?: string; parcours: Parcours; guide?: boolean }) {
  const { sombre } = useAppli()
  const { i, suite, enchainer, vers } = parcours
  const [scene, poser] = useState<SceneFigure | null>(null)
  const [etat, suivre] = useState<EtatScene>('attente')
  const p = POSITIONS[positions[i]!]!, n = positions.length
  useEffect(() => { scene?.pose(p.figure) }, [scene, p])
  useEffect(() => { scene?.regler({ nuit: sombre }) }, [scene, sombre])
  return (
    <>
      <section className="scene">
        <Scene className="toile" creer={figure} surScene={poser} surEtat={suivre} description={`Figure sans visage : ${p.nom.toLowerCase()}`} repli={<Silhouette f={p.figure} />} />
        {titre && <div className="t"><h2>{titre}</h2></div>}
        {etat !== 'absente' && <span className={`aide ${etat === 'prete' ? 'passe' : ''}`}>{etat === 'prete' ? 'Glisse pour tourner' : 'La 3D se prépare'}</span>}
      </section>
      <div className="fil" style={{ gridTemplateColumns: `repeat(${n},1fr)` }}>{positions.map((k, j) => <button key={k} className={j < i ? 'vu' : ''} aria-current={j === i ? 'step' : undefined} aria-label={POSITIONS[k]!.nom} onClick={() => vers(j)}><Etoile /></button>)}</div>
      <section className="pz" aria-live={suite ? 'off' : 'polite'} key={positions[i]}>
        <h3>{p.nom}</h3>
        <p className="do">{p.geste}</p>
        <div className={`paroles ${p.paroles.length > 1 || p.paroles[0]!.ar.length > 30 ? 'serrees' : ''}`}>{p.paroles.map((x) => <div key={x.ar}><p className="ar say" lang="ar">{x.ar}</p><Phon texte={x.phon} /><p>{x.fr}</p></div>)}</div>
      </section>
      {/* Hors de la section renouvelée à chaque position, pour garder le clavier. Lire les précisions arrête l'enchaînement. */}
      <div className="liens">{!guide && <button className="lien" onClick={() => enchainer(!suite)}>{suite ? 'Pause' : 'Enchaîner'}</button>}<Precisions p={p} surOuvre={() => enchainer(false)} /></div>
      {guide && <div className="nav2"><button className="btn line" onClick={() => enchainer(!suite)}>{suite ? 'Pause' : 'Enchaîner'}</button><button className="btn" onClick={() => vers(i + 1)}>{i === n - 1 ? 'Revoir' : 'Position suivante'}</button></div>}
      <Avertissement />
    </>
  )
}

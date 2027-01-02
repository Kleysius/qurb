import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AVERTISSEMENT_ABLUTIONS } from '../../contenu/ablutions.ts'
import { AVERTISSEMENT } from '../../contenu/priere.ts'
import type { Ablution, FigureAblution, FigurePriere, Position } from '../../contenu/types.ts'
import { ablutions, figure, LAVAGES, POSES, type SceneFigure } from '../scenes/figure.ts'
import { Scene, type EtatScene } from '../scenes/Scene.tsx'
import { useAppli } from './app.tsx'
import { Etoile } from './ornements.tsx'
import { Feuille, lier, Phon, Sources } from './Source.tsx'

/** Silhouette fixe, tirée des mêmes points que la figure en 3D. */
export function Silhouette({ f }: { f: FigurePriere | FigureAblution }) {
  const lave = f in LAVAGES, p = lave ? LAVAGES[f as FigureAblution] : POSES[f as FigurePriere], q = (i: number) => `${(p[i * 3]! * 100).toFixed(1)} ${(-p[i * 3 + 1]! * 100).toFixed(1)}`
  const [t, c, b] = [0, 1, 2]
  const ligne = (w: number, ...k: number[]) => <path d={`M${k.map(q).join('L')}`} strokeWidth={w} />
  return (
    <svg className="silhouette" viewBox={lave ? '-75 -142 190 150' : '-90 -185 190 200'} aria-hidden="true">
      <path className="sol" d="M-80 4H92" strokeWidth="2" />
      {lave && <g className="bassin"><path d="M-34 -36H-4V0H-34ZM56 -44H64L70 0H50Z" /><path d="M39 -62H81C80 -48 70 -42 60 -42S40 -48 39 -62Z" /></g>}
      {ligne(30, c, b)}{ligne(22, b, 4, 6)}{lave && ligne(13, c, 7, 9, 11)}{ligne(14, c, 8, 10, 12)}
      <circle cx={(p[t * 3]! * 100).toFixed(1)} cy={(-p[1]! * 100).toFixed(1)} r="12" />
      {lave && f !== 'repos' && <path className="lavee" d={`M${(p[50]! * 100).toFixed(1)} ${(-p[51]! * 100).toFixed(1)}L${(p[54]! * 100).toFixed(1)} ${(-p[55]! * 100).toFixed(1)}`} strokeWidth={(p[53]! * 190).toFixed(1)} />}
    </svg>
  )
}

const Avertissement = ({ titre, texte }: typeof AVERTISSEMENT) => <aside className="avis"><h3>{titre}</h3><p>{texte}</p></aside>

/** Ce qui éclaire sans servir pendant le geste : nuances, références, lecture de la phonétique. */
function Precisions({ p, surOuvre }: { p: Position | Ablution; surOuvre(): void }) {
  const paroles = 'paroles' in p ? p.paroles : null
  const [ouvert, ouvrir] = useState(false)
  return (
    <>
      <button className="lien" onClick={() => { surOuvre(); ouvrir(true) }}>Précisions et sources</button>
      {ouvert && (
        <Feuille titre={p.nom} fermer={() => ouvrir(false)}>
          {p.note && <p>{p.note}</p>}
          <Sources intro="Le geste" refs={p.appuis} />
          {paroles && <><Sources intro="Les paroles" refs={paroles.map((x) => x.source)} /><p className="note">Les voyelles des paroles sont notées pour t'aider à lire. La phonétique est approximative : h, s, d et dh y notent chacun deux lettres arabes.</p></>}
        </Feuille>
      )}
    </>
  )
}

/** La position montrée, et l'enchaînement automatique. `tout` : la dernière a été vue au moins une fois. `deTete` : chacune reste à trouver (`cachee`) jusqu'à ce qu'on la montre. */
export function useParcours(n: number, deTete = false) {
  const [i, aller] = useState(0)
  const [montree, montrer] = useState(false)
  const cachee = deTete && !montree
  const [suite, enchainer] = useState(false)
  const [fini, voir] = useState(false)
  /* Lu dès le premier affichage de la dernière position : le bouton ne montre jamais l'ancien libellé. */
  const tout = fini || (i === n - 1 && !cachee)
  const fin = useRef(0)
  useEffect(() => { if (tout) { voir(true); fin.current = performance.now() } }, [tout])
  useEffect(() => {
    if (!suite) return
    const m = setInterval(() => aller((k) => (k + 1) % n), 4200)
    return () => clearInterval(m)
  }, [suite, n])
  /* Le bouton du bas vient de changer de rôle : un double appui ne doit pas sauter la dernière position. */
  const arrive = () => performance.now() - fin.current < 500
  return { i, suite, tout, deTete, cachee, arrive, enchainer, montrer: () => montrer(true), vers: (k: number) => { enchainer(false); montrer(false); aller((k + n) % n) } }
}
export type Parcours = ReturnType<typeof useParcours>

/** `guide` : la page porte ses propres boutons. Dans une leçon, celui du bas fait avancer, pour n'en avoir qu'un. */
export function Gestes({ etapes, titre, parcours, guide }: { etapes: Position[] | Ablution[]; titre?: ReactNode; parcours: Parcours; guide?: boolean }) {
  const { sombre } = useAppli()
  const { i, suite, deTete, cachee, enchainer, vers } = parcours
  const [scene, poser] = useState<SceneFigure<FigurePriere | FigureAblution> | null>(null)
  const [etat, suivre] = useState<EtatScene>('attente')
  const p = etapes[i]!, n = etapes.length, paroles = 'paroles' in p ? p.paroles : null
  const f = cachee ? 'repos' : p.figure, nom = cachee ? `Étape ${i + 1} sur ${n}` : p.nom
  useEffect(() => { scene?.pose(f) }, [scene, f])
  useEffect(() => { scene?.regler({ nuit: sombre }) }, [scene, sombre])
  return (
    <>
      <section className={`scene ${paroles ? '' : 'haute'}`}>
        <Scene<SceneFigure<FigurePriere | FigureAblution>> className="toile" creer={paroles ? figure : ablutions} surScene={poser} surEtat={suivre} description={cachee ? 'Figure sans visage, assise près d’un bassin' : `Figure sans visage : ${p.nom.toLowerCase()}`} repli={<Silhouette f={f} />} />
        {titre && <div className="t">{titre}</div>}
        {etat !== 'absente' && <span className={`aide ${etat === 'prete' ? 'passe' : ''}`}>{etat === 'prete' ? 'Glisse pour tourner' : 'La 3D se prépare'}</span>}
      </section>
      <div className="fil" style={{ gridTemplateColumns: `repeat(${n},1fr)` }}>{etapes.map((e, j) => <button key={e.nom} className={j < i ? 'vu' : ''} aria-current={j === i ? 'step' : undefined} aria-label={deTete ? `Étape ${j + 1}` : e.nom} onClick={() => vers(j)}><Etoile /></button>)}</div>
      <section className="pz" aria-live={suite ? 'off' : 'polite'} key={`${i}${cachee}`}>
        <h3>{nom}{!cachee && 'fois' in p && p.fois && <> <span className="fois">{p.fois === 1 ? 'une seule fois' : `${p.fois} fois`}</span></>}</h3>
        {paroles ? <>
          <p className="do">{p.geste}</p>
          <div className={`paroles ${paroles.length > 1 || paroles[0]!.ar.length > 30 ? 'serrees' : ''}`}>{paroles.map((x) => <div key={x.ar}><p className="ar say" lang="ar">{x.ar}</p><Phon texte={x.phon} /><p>{x.fr}</p></div>)}</div>
        </> : (
          <div className="paroles lavage">{cachee ? <p>{lier('Quel geste vient maintenant ? Fais-le, puis vérifie.')}</p> : <p>{lier(p.geste)}</p>}</div>
        )}
      </section>
      {/* Hors de la section renouvelée à chaque position, pour garder le clavier. Lire les précisions arrête l'enchaînement. */}
      <div className="liens">{!guide && !deTete && <button className="lien" onClick={() => enchainer(!suite)}>{suite ? 'Pause' : 'Enchaîner'}</button>}{!cachee && <Precisions p={p} surOuvre={() => enchainer(false)} />}</div>
      {guide && <div className="nav2"><button className="btn line" onClick={() => enchainer(!suite)}>{suite ? 'Pause' : 'Enchaîner'}</button><button className="btn" onClick={() => vers(i + 1)}>{i === n - 1 ? 'Revoir' : paroles ? 'Position suivante' : 'Étape suivante'}</button></div>}
      <Avertissement {...(paroles ? AVERTISSEMENT : AVERTISSEMENT_ABLUTIONS)} />
    </>
  )
}

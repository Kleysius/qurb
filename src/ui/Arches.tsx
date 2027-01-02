import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Rubrique } from '../../contenu/rubriques.ts'
import { PAYSAGES, paysage, type ScenePaysage } from '../scenes/paysage.ts'
import { Scene, type EtatScene } from '../scenes/Scene.tsx'
import { useAppli } from './app.tsx'
import { arc, etoile, polygone } from './ornements.tsx'

/** Deux proportions d'arche. Tout le reste s'en déduit. */
const FORMES = { grande: [320, 290], petite: [100, 118] } as const
type Forme = keyof typeof FORMES

/** Hauteur de l'arc à une abscisse, pour y pendre une lumière. */
const courbe = (w: number) => {
  const r = w / 2, s = r * 1.18, pts: [number, number][] = []
  for (let i = 0; i <= 14; i++) { const t = i / 14, u = 1 - t; pts.push([3 * u * t * t * r * 0.52 + t ** 3 * r, u ** 3 * s + 3 * u * u * t * (s - r * 0.72) + 3 * u * t * t * r * 0.22]) }
  return pts
}
/** Le contour en pourcentages : Safari découpe ainsi un canvas sans détour. */
const contour = (f: Forme) => {
  const [w, h] = FORMES[f], g = courbe(w), p = (x: number, y: number) => `${((x / w) * 100).toFixed(2)}% ${((y / h) * 100).toFixed(2)}%`
  return `polygon(0 100%,${g.map(([x, y]) => p(x, y)).join()},${[...g].reverse().map(([x, y]) => p(w - x, y)).join()},100% 100%)`
}
const CONTOURS = { grande: contour('grande'), petite: contour('petite') }

/** La géométrie propre à chaque rubrique : des étoiles à 8, 16, 12 et 10 branches. */
const TRAMES: Record<Rubrique['id'], [n: number, k: number, r: number][]> = {
  bases: [[8, 3, 1], [8, 2, 1], [8, 3, 0.54]],
  priere: [[16, 7, 1], [16, 5, 0.66], [16, 3, 0.36]],
  coeur: [[12, 5, 1], [12, 4, 1], [12, 5, 0.52]],
  coran: [[10, 3, 1], [10, 4, 1], [10, 3, 0.48]],
}
const part = (x: number) => x - Math.floor(x)

/** L'ouvrage d'une arche, par-dessus le paysage : sa trame dorée, son filet, et une étoile suspendue par leçon terminée. */
function Ouvrage({ id, faits, forme }: { id: Rubrique['id']; faits: number; forme: Forme }) {
  const [w, h] = FORMES[forme], R = w * 0.47, g = forme === 'grande', e = g ? 8.5 : 5.2
  /* Deux pas irrationnels : chaque lumière de plus tombe dans un vide, sans amas ni rangée. */
  const lampes = Array.from({ length: faits }, (_, i) => ({ x: w * (0.15 + 0.7 * part(0.25 + i * 0.618)), y: h * (0.28 + 0.18 * part(0.3 + i * 0.7549)) }))
  return (
    <svg className="ouvrage" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">
      <g transform={`translate(${w / 2} ${w * 0.56})`} fill="none" stroke="url(#trame)" strokeWidth={g ? 1 : 0.7} strokeLinejoin="round">{TRAMES[id].map(([n, k, r]) => <path key={`${k}-${r}`} d={polygone(n, k, R * r)} />)}</g>
      {lampes.map(({ x, y }, i) => <g key={i} className="lampe"><path d={`M${x.toFixed(1)} 0V${(y - e).toFixed(1)}`} stroke="#ffe2a0" strokeWidth={g ? 0.8 : 0.5} opacity=".6" /><circle cx={x} cy={y} r={e * 2.7} fill="url(#halo)" /><path className="astre" d={etoile(x, y, e)} fill="#ffe3a4" stroke="#fff7df" strokeWidth=".6" /></g>)}
      <path d={arc(0.8, 0.9, w - 1.6, h + 4)} fill="none" stroke="url(#or)" strokeWidth={g ? 2 : 1.4} />
    </svg>
  )
}

/** Le sol du dessin, tel que l'éclaire la 3D. */
const SOLS: Record<Rubrique['id'], string> = { bases: '#a88a55', priere: '#22383a', coeur: '#8a4029', coran: '#2c7f78' }
const teinte = (id: Rubrique['id'], i: number) => `rgb(${PAYSAGES[id].slice(10 + i * 3, 13 + i * 3).map((n) => Math.round(255 * n ** (1 / 2.2))).join()})`
/** Le même paysage en dessin fixe, avant la 3D ou sans elle. */
function Decor({ id }: { id: Rubrique['id'] }) {
  return (
    <svg className="decor" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id={`air-${id}`} x2="0" y2="1"><stop stopColor={teinte(id, 0)} /><stop offset=".56" stopColor={teinte(id, 1)} /></linearGradient></defs>
      <path d="M0 0h100v100H0z" fill={`url(#air-${id})`} />
      <g fill={SOLS[id]}><path d="M0 58c14-5 24-4 38 0s30 4 62-3v45H0z" opacity=".55" /><path d="M0 70c20-10 40-8 58-2s28 5 42 0v32H0z" /></g>
    </svg>
  )
}

/** Une petite arche : la photo du paysage dès que la 3D est prête, son dessin sinon. */
export function PetiteArche({ id, faits, scene }: { id: Rubrique['id']; faits: number; scene?: ScenePaysage | null }) {
  const c = useRef<HTMLCanvasElement>(null)
  const { sombre } = useAppli()
  const [prise, noter] = useState(false)
  useEffect(() => { if (scene && c.current) noter((p) => scene.photo(c.current!, id) || p) }, [scene, id, sombre])
  return (
    <span className="arche petite" style={{ clipPath: CONTOURS.petite }}>
      <Decor id={id} />{scene !== undefined && <canvas ref={c} className={prise ? 'prise' : ''} width="200" height="236" />}
      <Ouvrage id={id} faits={faits} forme="petite" />
    </span>
  )
}

/** La grande arche, vivante. Elle passe d'une rubrique à l'autre sans se recharger. */
export function GrandeArche({ id, faits, marche, surPrete, children }: { id: Rubrique['id']; faits: number; marche: boolean; surPrete?(s: ScenePaysage | null): void; children: ReactNode }) {
  const { sombre } = useAppli()
  const [s, poser] = useState<ScenePaysage | null>(null)
  const [etat, suivre] = useState<EtatScene>('attente')
  useEffect(() => { s?.regler({ paysage: id, nuit: sombre }) }, [s, id, sombre])
  useEffect(() => { surPrete?.(etat === 'prete' ? s : null) }, [s, etat])
  return (
    <div className="arche grande" style={{ clipPath: CONTOURS.grande }}>
      <Scene className="toile" creer={paysage} surScene={poser} surEtat={suivre} marche={marche} repli={<Decor id={id} />} />
      <Ouvrage id={id} faits={faits} forme="grande" />
      <div className="dit">{children}</div>
    </div>
  )
}

/** Une image dans une arche, pour un lieu. */
export const ArcheImage = ({ src }: { src: string }) => (
  <span className="arche petite" style={{ clipPath: CONTOURS.petite }}><img src={src} alt="" decoding="async" />
    <svg className="ouvrage" viewBox="0 0 100 118" aria-hidden="true"><path d={arc(0.8, 0.9, 98.4, 122)} fill="none" stroke="url(#or)" strokeWidth="1.4" /></svg></span>
)

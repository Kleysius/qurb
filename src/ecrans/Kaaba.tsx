import { useEffect, useState } from 'react'
import { kaaba, type SceneKaaba } from '../scenes/kaaba.ts'
import { Scene, type EtatScene } from '../scenes/Scene.tsx'
import { aller, useAppli, useEchap } from '../ui/app.tsx'
import { ICONES } from '../ui/ornements.tsx'

const Dessin = () => (
  <svg className="dessin" viewBox="0 0 200 200" aria-hidden="true">
    <path d="M0 150h200v50H0z" fill="#d9c9a6" /><path d="M48 58l44 14v98l-44-16z" fill="#0b0d0c" /><path d="M92 72l66-12v92l-66 18z" fill="#141715" />
    <path d="M48 76l44 15v9L48 85zM92 91l66-13v9l-66 13z" fill="#d8a33f" /><path d="M108 116l16-3v34l-16 4z" fill="#e0ad4a" /><circle cx="92" cy="152" r="4" fill="#cfd3d2" />
  </svg>
)

export function SceneDeLaKaaba({ grande }: { grande?: boolean }) {
  const { sombre } = useAppli()
  const [s, poser] = useState<SceneKaaba | null>(null)
  const [etat, suivre] = useState<EtatScene>('attente')
  const [pres, approcher] = useState(false)
  useEffect(() => { s?.regler({ nuit: sombre }) }, [s, sombre])
  return (
    <div className={`kaaba ${grande ? 'grande' : ''}`}>
      <Scene className="toile" creer={kaaba} surScene={poser} surEtat={suivre} description="La Kaaba en trois dimensions : un cube drapé de noir, un bandeau et une porte dorés, la Pierre noire sertie d'argent à l'angle." repli={<Dessin />} />
      <div className="bas">
        {s && etat === 'prete' && <button className="btn verre" aria-pressed={pres} onClick={() => { s.pierre(!pres); approcher(!pres) }}>{pres ? 'Prendre du recul' : 'Approcher la Pierre noire'}</button>}
        <p>{etat === 'prete' ? 'Glisse pour tourner autour. ' : etat === 'attente' ? 'La 3D se prépare. ' : ''}Évocation, pas un relevé exact. Les broderies n'imitent aucune écriture.</p>
      </div>
    </div>
  )
}

export function Kaaba() {
  useEchap(() => aller('', true))
  return (
  <div className="lieu" role="dialog" aria-label="La Kaaba">
    <SceneDeLaKaaba grande />
    <header><button className="x" autoFocus onClick={() => aller('', true)} aria-label="Fermer"><ICONES.fermer /></button><h2>La Kaaba</h2></header>
  </div>
  )
}

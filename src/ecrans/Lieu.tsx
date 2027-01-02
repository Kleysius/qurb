import { useEffect, useState, type ReactNode } from 'react'
import type { Lieu } from '../scenes/moteur.ts'
import { Scene, type EtatScene } from '../scenes/Scene.tsx'
import { aller, useAppli, useEchap } from '../ui/app.tsx'
import { ICONES } from '../ui/ornements.tsx'

export interface Visite {
  creer(canvas: HTMLCanvasElement): Lieu | null
  /** Ce que la scène montre, pour qui ne la voit pas. */
  description: string
  bouton: string
  geste: string
  note: string
  /** Dessin fixe, quand la 3D n'est pas là. */
  dessin: ReactNode
}

export function SceneDuLieu({ de, grande }: { de: Visite; grande?: boolean }) {
  const { sombre } = useAppli()
  const [s, poser] = useState<Lieu | null>(null)
  const [etat, suivre] = useState<EtatScene>('attente')
  const [pres, approcher] = useState(false)
  useEffect(() => { s?.regler({ nuit: sombre }) }, [s, sombre])
  return (
    <div className={`visite ${grande ? 'grande' : ''}`}>
      <Scene className="toile" creer={de.creer} surScene={poser} surEtat={suivre} description={de.description} repli={de.dessin} />
      <div className="bas">
        {s && etat === 'prete' && <button className="btn verre" aria-pressed={pres} onClick={() => { s.approcher(!pres); approcher(!pres) }}>{pres ? 'Prendre du recul' : de.bouton}</button>}
        <p>{etat === 'prete' ? `${de.geste} ` : etat === 'attente' ? 'La 3D se prépare. ' : ''}{de.note}</p>
      </div>
    </div>
  )
}

export function EcranDuLieu({ nom, de }: { nom: string; de: Visite }) {
  const { retour } = useAppli(), fermer = () => aller(retour, true)
  useEchap(fermer)
  return (
    <div className="lieu" role="dialog" aria-label={nom}>
      <SceneDuLieu de={de} grande />
      <header><button className="x" autoFocus onClick={fermer} aria-label="Fermer"><ICONES.fermer /></button><h2>{nom}</h2></header>
    </div>
  )
}

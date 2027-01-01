import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Vue } from './moteur.ts'

interface Props<S extends Vue> {
  creer(canvas: HTMLCanvasElement): S | null
  /** Appelé une fois la scène prête, puis avec `null` quand elle disparaît. */
  surScene(s: NoInfer<S> | null): void
  marche?: boolean
  className?: string
  description?: string
  repli: ReactNode
}

/** Le canvas est créé à la main : un contexte graphique libéré ne se rouvre pas sur le même élément. */
export function Scene<S extends Vue>({ creer, surScene, marche = true, className, description, repli }: Props<S>) {
  const hote = useRef<HTMLDivElement>(null)
  const scene = useRef<S | null>(null)
  const [etat, poser] = useState<'attente' | 'prete' | 'absente'>('attente')
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const h = hote.current!, c = document.createElement('canvas')
    h.append(c)
    const s = creer(c)
    if (!s) { c.remove(); poser('absente'); return }
    scene.current = s
    c.addEventListener('pret', () => poser('prete'))
    c.addEventListener('echec', () => { scene.current = null; surScene(null); s.detruire(); c.remove(); poser('absente') })
    surScene(s)
    const o = new IntersectionObserver(([e]) => setVisible(e!.isIntersecting))
    o.observe(h)
    return () => { o.disconnect(); surScene(null); scene.current = null; s.detruire(); c.remove() }
    // La scène vit autant que le composant.
  }, [])

  useEffect(() => { if (marche && visible) scene.current?.jouer(); else scene.current?.arreter() }, [marche, visible])

  return <div ref={hote} className={`${className ?? ''} ${etat}`} role={description ? 'img' : undefined} aria-label={description} aria-hidden={description ? undefined : true}><div className="repli">{repli}</div></div>
}

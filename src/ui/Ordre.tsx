import { useEffect, useRef, useState } from 'react'
import { melanger } from '../coeur/ordre.ts'

/** Remettre des étapes dans l'ordre, une touche à la fois. Chaque étape reste à sa place jusqu'à la fin. */
export function Ordre({ etapes, place, placer }: { etapes: string[]; place: number; placer(n: number): void }) {
  const [melange] = useState(() => melanger(etapes.length))
  const [faux, signaler] = useState(-1)
  const liste = useRef<HTMLOListElement>(null)
  const fini = place === etapes.length
  /* Les boutons disparaissent avec la dernière touche : le clavier passe à la liste remise en ordre. */
  const joue = useRef(false)
  useEffect(() => { if (fini && joue.current) liste.current?.focus({ preventScroll: true }) }, [fini])
  const toucher = (i: number) => { if (i < place) return; joue.current = true; if (i === place) { signaler(-1); placer(place + 1) } else signaler(i) }
  if (fini) return (
    <>
      <ol className="ordre" ref={liste} tabIndex={-1} aria-label="Dans l'ordre">{etapes.map((t, i) => <li key={t} style={{ animationDelay: `${i * 0.07}s` }}>{t}</li>)}</ol>
      <p className="why" role="status"><b>Voilà le bon ordre.</b> Relis-le une fois, du premier au dernier.</p>
    </>
  )
  return (
    <>
      <div className="opts ranger">{melange.map((i) => (
        <button key={i} className={i < place ? 'place' : i === faux ? 'faux' : ''} aria-disabled={i < place} onClick={() => toucher(i)}>
          <span className="rang" aria-hidden="true">{i < place ? i + 1 : ''}</span><span>{etapes[i]}{i < place && <span className="lu">, numéro {i + 1}</span>}</span>
        </button>
      ))}</div>
      <p className="why" role="status">{faux >= 0 ? <><b>Pas encore.</b> Une autre étape vient avant.</> : ''}</p>
      <button className="lien" onClick={() => { joue.current = true; placer(etapes.length) }}>Voir l'ordre</button>
    </>
  )
}

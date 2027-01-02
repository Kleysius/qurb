import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { LECONS } from '../../contenu/lecons.ts'
import { nomCourt, RESERVES, texteDe } from '../../contenu/index.ts'
import type { Ref } from '../../contenu/types.ts'
import { ICONES } from './ornements.tsx'

const EXPLIQUES = new Set(LECONS.map((l) => texteDe(l.source).cle))

export function Feuille({ titre, fermer, children }: { titre: string; fermer(): void; children: ReactNode }) {
  const d = useRef<HTMLDialogElement>(null)
  /* Fermée avant d'être retirée, la feuille rend le clavier au bouton qui l'a ouverte. */
  useLayoutEffect(() => { const x = d.current!; x.showModal(); x.querySelector<HTMLElement>('[data-focus]')?.focus(); return () => x.close() }, [])
  /* React fait remonter la fermeture d'une feuille ouverte par-dessus : seule la sienne compte. */
  return (
    <dialog ref={d} className="feuille" aria-label={titre} onClose={(e) => { if (e.target === d.current) fermer() }} onClick={(e) => { if (e.target === d.current) fermer() }}>
      <div className="contenu-feuille">
        <header><h2>{titre}</h2><button className="x" onClick={fermer} aria-label="Fermer"><ICONES.fermer /></button></header>
        {children}
      </div>
    </dialog>
  )
}

export function Reference({ de }: { de: Ref }) {
  const t = texteDe(de)
  return <p className="cite">{t.genre === 'Coran' ? `Coran, ${t.reference}. Traduction de ${t.version}.` : `${t.provenance} ${t.version}.`}</p>
}

/** Jamais de coupure après un trait d'union (« r-rahîm », « passe-t-on ») ni avant un signe double : il ouvrirait la ligne suivante. */
export const lier = (t: string) => t.replace(/-/g, '-\u2060').replace(/ (?=[?!:;])/g, '\u00A0')
export const Phon = ({ texte }: { texte: string }) => <p className="ph">{lier(texte)}</p>

/** Les notes du traducteur, à portée de doigt sans couper la lecture. */
export const Notes = ({ texte }: { texte: string }) => <details className="explication notes"><summary>Note du traducteur</summary><p className="note">{texte}</p></details>

/** Un long verset s'écrit plus petit, pour que sa traduction commence sur le même écran. */
const LONG = 110
/** Un verset de plusieurs écrans s'ouvre sur sa traduction, sinon le sens n'arrive qu'après un long défilement. */
const TRES_LONG = 320

/** Le texte d'origine, jamais séparé de sa référence. */
export function Texte({ de, mots }: { de: Ref; mots?: boolean }) {
  const t = texteDe(de)
  /* Un hadith se lit d'abord en français ; un verset s'ouvre sur l'arabe. */
  if (t.genre === 'Hadith') return <><p className="trad">{t.fr}</p><Reference de={de} /><div className="enlu suite"><p className="ar hadith" lang="ar">{t.ar}</p></div></>
  const loin = t.ar.length > TRES_LONG
  const arabe = <div className={`enlu ${loin ? 'suite' : ''}`}><p className={`ar ${mots && !loin ? 'mots' : ''} ${t.ar.length > LONG ? 'long' : ''}`} lang="ar">{t.ar}</p></div>
  return (
    <>
      {!loin && arabe}
      <p className="trad">{t.fr}</p>
      {t.notes && <Notes texte={t.notes} />}
      <Reference de={de} />
      {loin && arabe}
    </>
  )
}

export function Explication({ de }: { de: Ref }) {
  const t = texteDe(de)
  if (!t.explication) return null
  return (
    <details className="explication"><summary>Lire l'explication d'origine</summary>
      {RESERVES[t.cle] && <p className="reserve">{RESERVES[t.cle]}</p>}
      {t.explication.split('\n').filter((p) => p.trim()).map((p, i) => <p key={i}>{p}</p>)}
      {t.enseignements.length > 0 && <><h3>Enseignements joints au hadith</h3><ul className="limites">{t.enseignements.map((e) => <li key={e}>{e}</li>)}</ul></>}
      <p className="cite">{`${t.explicationVersion}.`}</p>
    </details>
  )
}

export function Signaler({ de }: { de: Ref }) {
  const [etat, dire] = useState<'' | 'copie' | 'echec'>('')
  const t = texteDe(de), ligne = `Qurb, erreur à vérifier : ${t.genre} ${t.reference} (version ${t.version})`
  return (
    <div className="signaler">
      <button className="lien" onClick={() => navigator.clipboard.writeText(ligne).then(() => dire('copie'), () => dire('echec'))}>Signaler une erreur</button>
      <p role="status" className="note">{etat === 'copie' ? 'Référence copiée. Envoie-la à la personne qui t’a donné Qurb.' : etat === 'echec' ? `Copie refusée. Note cette référence : ${ligne}` : ''}</p>
    </div>
  )
}

export function LienSource({ de }: { de: Ref }) {
  const [ouvert, ouvrir] = useState(false)
  const nom = nomCourt(de), t = texteDe(de)
  return (
    <>
      <button className="lien" onClick={() => ouvrir(true)}>{nom}</button>
      {ouvert && (
        <Feuille titre={nom} fermer={() => ouvrir(false)}>
          <Texte de={de} />
          {t.genre === 'Hadith' || EXPLIQUES.has(t.cle) ? <Explication de={de} /> : <p className="note">L'explication abrégée de ce verset n'est pas affichée ici. Elle se lit sur QuranEnc.com.</p>}
          <Signaler de={de} />
        </Feuille>
      )}
    </>
  )
}

export function Sources({ refs, intro = 'D’après' }: { refs: Ref[]; intro?: string }) {
  const uniques = [...new Map(refs.map((r) => [texteDe(r).cle, r])).values()]
  return <p className="sources"><span>{intro}</span>{uniques.map((r) => <LienSource key={texteDe(r).cle} de={r} />)}</p>
}

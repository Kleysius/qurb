import { useEffect, useRef, useState, type ReactNode } from 'react'
import { verset } from '../../contenu/index.ts'
import { phonetique } from '../../contenu/phonetique.ts'
import { adresse, preparer, reciter } from '../coeur/audio.ts'
import { ecart } from '../coeur/dates.ts'
import { repondreRevision } from '../coeur/revision.ts'
import { useAppli } from './app.tsx'
import { ICONES } from './ornements.tsx'
import { Phon } from './Source.tsx'

export type Voile = 0 | 1 | 2
export const VOILES = ['Tout voir', 'Un sur deux', 'Tout cacher'] as const

/** Un verset dont les mots se cachent, puis se vérifient au doigt. */
export function Mots({ s, v, voile }: { s: number; v: number; voile: Voile }) {
  const [vus, voir] = useState<number[]>([])
  /* Les mots visibles restent un seul texte : isolés dans des balises, certains quittent la ligne sous Safari. */
  const suite: ReactNode[] = []
  let texte = ''
  verset(s, v).ar.split(' ').forEach((m, i) => {
    if (!((voile === 2 || (voile === 1 && i % 2 === 1)) && !vus.includes(i))) { texte += `${m} `; return }
    suite.push(texte, <button key={i} className="hid" aria-label={`Mot ${i + 1} caché, l'afficher`} onClick={(e) => {
      /* Le mot découvert redevient du texte : le clavier passe au mot caché suivant. */
      const tous = [...e.currentTarget.parentElement!.querySelectorAll<HTMLElement>('.hid')], k = tous.indexOf(e.currentTarget)
      ;(tous[k + 1] ?? tous[k - 1] ?? e.currentTarget.parentElement!).focus({ preventScroll: true })
      voir([...vus, i])
    }}>{m}</button>, ' ')
    texte = ''
  })
  return <>{suite}{texte}</>
}

/** Lecture d'une suite de versets. `en` : position en cours, ou -1. */
export function useRecitation(s: number, versets: number[]) {
  const { etat, dire } = useAppli()
  const [en, poser] = useState(-1)
  const arret = useRef<(() => void) | null>(null)
  const r = etat.reglages.recitateur, cle = versets.join()
  useEffect(() => { void preparer(versets.map((v) => adresse(r, s, v))) }, [r, s, cle])
  useEffect(() => () => arret.current?.(), [s, cle, r])
  const arreter = () => arret.current?.()
  const lire = (liste = versets) => {
    arret.current = reciter(liste.map((v) => adresse(r, s, v)), {
      verset: poser,
      fin: () => { poser(-1); arret.current = null },
      erreur: () => dire('La récitation n’a pas pu démarrer. Elle demande du réseau la première fois.'),
    })
  }
  return { en, lire, arreter }
}

export function Autoevaluation({ s }: { s: number }) {
  const { etat, auj, changer } = useAppli()
  const [repondu, poser] = useState(false)
  const r = etat.revisions[s]
  const repondre = async (su: boolean) => { if (await changer((e) => repondreRevision(e, String(s), su, auj))) poser(true) }
  if (repondu && r) {
    const d = Math.max(1, ecart(auj, r.prochaine))
    return <p className="why" role="status">C'est noté. Qurb te la reproposera {d === 1 ? 'demain' : `dans ${d} jours`}, si tu ouvres l'application.</p>
  }
  return <div className="deux"><button className="btn line" onClick={() => repondre(false)}>Pas encore</button><button className="btn line" onClick={() => repondre(true)}>Je la sais</button></div>
}

export function Memoriser({ s, versets, cacher, evaluer }: { s: number; versets: number[]; cacher?: boolean; evaluer?: boolean }) {
  const [i, aller] = useState(0)
  const [voile, voiler] = useState<Voile>(cacher ? 2 : 0)
  const v = versets[i]!, plusieurs = versets.length > 1
  const { en, lire, arreter } = useRecitation(s, [v])
  return (
    <div className="memo">
      <div className="enlu">
        <p className={`ar grand ${voile ? '' : 'mots'}`} lang="ar" tabIndex={-1} key={`${v}-${voile}`}><Mots s={s} v={v} voile={voile} /></p>
        {voile ? <p className="geste">Récite, puis touche un mot pour vérifier</p> : <Phon texte={phonetique[`${s}:${v}`]!} />}
        <p className="fr">{verset(s, v).fr}</p>
      </div>
      {plusieurs && (
        <div className="pages">
          <button className="btn line" aria-disabled={i === 0} onClick={() => aller(Math.max(0, i - 1))}>Précédent</button>
          <span aria-live="polite">Verset {i + 1} sur {versets.length}</span>
          <button className="btn line" aria-disabled={i === versets.length - 1} onClick={() => aller(Math.min(versets.length - 1, i + 1))}>Suivant</button>
        </div>
      )}
      <div className="seg" role="group" aria-label="Mots cachés">{VOILES.map((t, k) => <button key={t} aria-pressed={voile === k} onClick={() => voiler(k as Voile)}>{t}</button>)}</div>
      <button className="btn line ecouter" onClick={() => (en < 0 ? lire() : arreter())}>{en < 0 ? <ICONES.lire /> : <ICONES.arret />}{en < 0 ? 'Écouter ce verset' : 'Arrêter'}</button>
      <p className="cite">Traduction de Rachid Maach, QuranEnc.com. La phonétique est approximative : h, s, d et dh y notent chacun deux lettres arabes. L'audio fait foi.</p>
      {evaluer && <><h3>Tu l'as récitée en entier ?</h3><Autoevaluation s={s} /></>}
    </div>
  )
}

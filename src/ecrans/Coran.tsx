import { useEffect, useRef, useState } from 'react'
import { coran, verset } from '../../contenu/index.ts'
import { LECONS } from '../../contenu/lecons.ts'
import { phonetique } from '../../contenu/phonetique.ts'
import { rubrique } from '../../contenu/rubriques.ts'
import { SOURATES, sourate } from '../../contenu/sourates.ts'
import { RECITATEURS } from '../coeur/audio.ts'
import { aller, useAppli } from '../ui/app.tsx'
import { Lecons } from '../ui/Lecons.tsx'
import { Autoevaluation, Mots, useRecitation, VOILES, type Voile } from '../ui/Memoriser.tsx'
import { Etoile, ICONES } from '../ui/ornements.tsx'
import { Notes, Phon } from '../ui/Source.tsx'

/** La leçon qui porte sur une sourate se trouve avec elle. */
const leconsSur = (n: number) => rubrique('coran')!.lecons.filter((l) => { const p = LECONS[l - 1]!.pratique; return p.type === 'memoriser' && p.sourate === n })
const chiffres = new Intl.NumberFormat('ar-EG')

interface Page { n: number; memoire: boolean; marche: boolean }
function Sourate({ n, memoire, marche }: Page) {
  const { etat } = useAppli()
  const s = sourate(n), versets = Array.from({ length: s.versets }, (_, i) => i + 1)
  const [voile, voiler] = useState<Voile>(1)
  const v: Voile = memoire ? voile : 0
  const fois = memoire ? 3 : 1, liste = versets.flatMap((x) => Array<number>(fois).fill(x))
  const { en, lire, arreter } = useRecitation(n, versets)
  /* Une leçon ouverte par-dessus cache le bouton d'arrêt : la récitation s'arrête avec l'écran. */
  useEffect(() => { if (!marche) arreter() }, [marche])
  const [depuis, partir] = useState(0)
  const courant = en < 0 ? -1 : (depuis ? [depuis] : liste)[en] ?? -1
  const page = useRef<HTMLDivElement>(null)
  useEffect(() => { if (courant > 0) page.current?.querySelector('.on')?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }) }, [courant])
  return (
    <div className="ecran">
      <div className="defile" ref={page}>
        <header className="unwan"><div className="cart"><p className="nom" lang="ar">{s.ar}</p><h1>{s.nom}</h1><p>{s.sens}, {s.versets} versets</p></div></header>
        <div className="seg" role="group" aria-label="Sourate">{SOURATES.map((x) => <button key={x.n} aria-pressed={x.n === n} onClick={() => aller(`coran/${x.n}${memoire ? '/memoriser' : ''}`, true)}>{x.nom}</button>)}</div>
        <div className="seg" role="group" aria-label="Façon de lire"><button aria-pressed={!memoire} onClick={() => aller(`coran/${n}`, true)}>Lire</button><button aria-pressed={memoire} onClick={() => aller(`coran/${n}/memoriser`, true)}>Mémoriser</button></div>
        {memoire && <><div className="seg" role="group" aria-label="Mots cachés">{VOILES.map((t, k) => <button key={t} aria-pressed={voile === k} onClick={() => voiler(k as Voile)}>{t}</button>)}</div><p className="note marge">Récite, puis touche un mot caché pour vérifier. L'écoute répète chaque verset trois fois.</p></>}
        {!memoire && leconsSur(n).length > 0 && <section className="block sur" aria-label="Leçon sur cette sourate"><Lecons liste={leconsSur(n)} sous={() => ''} /></section>}
        <div className={courant > 0 ? 'lit' : ''}>{versets.map((k) => (
          <article key={`${k}-${v}`} className={`verse ${courant === k ? 'on' : ''}`}>
            <div className="tete"><button className="rosn" aria-label={`Écouter le verset ${k}`} onClick={() => { partir(k); lire([k]) }}><Etoile />{chiffres.format(k)}</button><p className="ar" lang="ar" tabIndex={-1}><Mots s={n} v={k} voile={v} /></p></div>
            {!v && <Phon texte={phonetique[`${n}:${k}`]!} />}
            <p className="fr">{verset(n, k).fr}</p>
            {verset(n, k).notes && !v && <Notes texte={verset(n, k).notes!} />}
          </article>
        ))}</div>
        {memoire && <section className="block"><h2>Tu l'as récitée en entier ?</h2><Autoevaluation s={n} /></section>}
        <p className="note marge">Traduction de {coran.versions.traduction}. La phonétique est approximative : h, s, d et dh y notent chacun deux lettres arabes. L'audio fait foi.</p>
      </div>
      <div className="play"><button onClick={() => { if (en < 0) { partir(0); lire(liste) } else arreter() }} aria-label={en < 0 ? 'Écouter la sourate' : 'Arrêter'}>{en < 0 ? <ICONES.lire /> : <ICONES.arret />}</button><span>{RECITATEURS[etat.reglages.recitateur].nom}<small aria-live="polite">{courant < 0 ? (memoire ? 'Chaque verset trois fois' : 'Verset par verset') : `Verset ${courant} sur ${s.versets}`}</small></span></div>
    </div>
  )
}
export const Coran = ({ n, memoire, marche }: Page) => <Sourate key={`${n}-${memoire}`} n={sourate(n) ? n : 1} memoire={memoire} marche={marche} />

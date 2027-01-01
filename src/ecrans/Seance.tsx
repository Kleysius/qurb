import { useEffect, useRef, useState } from 'react'
import { JOURS } from '../../contenu/jours.ts'
import { sourate } from '../../contenu/sourates.ts'
import type { Jour, Question } from '../../contenu/types.ts'
import { avancer, commencer, terminer } from '../coeur/progression.ts'
import { repondreRevision } from '../coeur/revision.ts'
import { aller, useAppli } from '../ui/app.tsx'
import { Gestes } from '../ui/Gestes.tsx'
import { Memoriser } from '../ui/Memoriser.tsx'
import { Etoile, ICONES, Rosace } from '../ui/ornements.tsx'
import { Explication, Signaler, Sources, Texte } from '../ui/Source.tsx'
import { SceneDeLaKaaba } from './Kaaba.tsx'

const ETAPES = ['Leçon', 'Texte', 'Pratique', 'Question 1', 'Question 2']
const TEXTE = 1

function Lecon({ jour }: { jour: Jour }) {
  return (
    <>
      <h1>{jour.titre}</h1>
      {jour.lecon.map((p) => <p key={p.texte} className="par">{p.texte}</p>)}
      <Sources refs={jour.lecon.map((p) => p.appui)} />
      <p className="note">Commentaire de Qurb, rédigé avec une IA à partir de ces textes, sans relecture par un imam. Le texte source vient juste après.</p>
    </>
  )
}

function Pratique({ jour }: { jour: Jour }) {
  const p = jour.pratique
  return (
    <>
      <h1>{p.titre}</h1>
      <p className="consigne">{p.consigne}</p>
      {p.type === 'prier' ? <Gestes positions={p.positions} /> : <Memoriser s={p.sourate} versets={p.versets} cacher={p.type === 'reviser'} evaluer={p.type === 'reviser'} />}
    </>
  )
}

function Questionner({ q, choix, choisir }: { q: Question; choix: number | null; choisir(i: number): void }) {
  return (
    <>
      <h1>{q.q}</h1>
      <div className="opts">{q.choix.map((c, i) => <button key={c} disabled={choix !== null} className={choix === null ? '' : i === q.bonne ? 'ok' : i === choix ? 'no choisi' : 'no'} onClick={() => choisir(i)}>{c}</button>)}</div>
      <div role="status">{choix !== null && <p className="why"><b>{choix === q.bonne ? 'Exact.' : `Pas tout à fait. La réponse : ${q.choix[q.bonne]}.`}</b> {q.correction}</p>}</div>
      {choix !== null && <Sources refs={[q.source]} />}
    </>
  )
}

const apprise = (j: Jour) => (j.pratique.type === 'memoriser' && j.pratique.versets.length === sourate(j.pratique.sourate).versets ? String(j.pratique.sourate) : null)

export function Seance({ n, courte, surFin }: { n: number; courte: boolean; surFin(n: number): void }) {
  const { etat, auj, changer } = useAppli()
  const jour = JOURS[n - 1]!
  /* Relire une journée déjà faite ne touche pas à la séance en cours. */
  const [relecture] = useState(() => !!etat.jours[n] && !etat.jours[n].courte)
  const [corrigee] = useState(() => !!etat.jours[n] && etat.jours[n].contenu < jour.version)
  const [aCompleter] = useState(() => !courte && !!etat.jours[n]?.courte)
  /* Compléter une ancienne journée n'efface pas l'étape d'une autre séance commencée. */
  const [suivie] = useState(() => !courte && !relecture && (!etat.enCours || etat.enCours.jour === n || !etat.jours[n]))
  const [etape, poser] = useState(() => (courte ? TEXTE : suivie && etat.enCours?.jour === n ? Math.min(etat.enCours.etape, ETAPES.length - 1) : 0))
  const [choix, choisir] = useState<number | null>(null)
  const [fini, finir] = useState(false)
  const corps = useRef<HTMLDivElement>(null)

  useEffect(() => { if (suivie) void changer((e) => commencer(e, n, auj)) }, [])
  useEffect(() => { corps.current?.scrollTo(0, 0); corps.current?.focus({ preventScroll: true }) }, [etape])
  useEffect(() => {
    const f = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) aller('', true) }
    addEventListener('keydown', f)
    return () => removeEventListener('keydown', f)
  }, [])

  const suite = async () => {
    if (!courte && etape < ETAPES.length - 1) {
      poser(etape + 1); choisir(null)
      if (suivie) await changer((e) => avancer(e, etape + 1))
      return
    }
    await changer((e) => {
      const f = terminer(e, n, auj, jour.version, courte), id = apprise(jour)
      return id && !courte && !f.revisions[id] ? repondreRevision(f, id, true, auj) : f
    })
    finir(true); surFin(n)
  }

  if (fini) return (
    <div className="fin" role="dialog" aria-label="Séance terminée">
      <h1>{relecture ? 'Relue, en entier' : aCompleter ? 'Séance complète' : 'Une lumière de plus'}</h1>
      <p>{relecture ? `Le jour ${n} reste allumé.` : aCompleter ? `Ta journée ${n} est faite en entier.` : `Ta journée ${n} est terminée.`}</p>
      <p className="act"><b>À vivre aujourd'hui</b>{jour.action}</p>
      <button className="btn or" autoFocus onClick={() => aller('', true)}>Revenir à l'accueil</button>
    </div>
  )

  const clair = etape === 0, question = etape >= 3 ? jour.questions[etape - 3]! : null
  const dernier = courte || etape === ETAPES.length - 1
  return (
    <div className={`sess ${clair ? '' : 'sombre'}`} role="dialog" aria-label={`Séance du jour ${n}`}>
      <div className="bar">
        <button className="x" onClick={() => aller('', true)} aria-label="Fermer la séance"><ICONES.fermer /></button>
        {courte ? <span className="steps" /> : <div className="steps" aria-hidden="true">{ETAPES.map((t, i) => <Etoile key={t} className={i <= etape ? 'on' : ''} />)}</div>}
        <span className="n">{ETAPES[etape]}</span>
      </div>
      <div className={`body ${clair ? 'lecon' : ''} ${jour.lieu ? 'avec-lieu' : ''} etape-${etape}`} ref={corps} tabIndex={-1} key={etape}>
        {clair && (jour.lieu ? <SceneDeLaKaaba /> : <div className="dome"><Rosace /></div>)}
        {corrigee && clair && <p className="corrige">Cette journée a été corrigée depuis ta lecture.</p>}
        {etape === 0 && <Lecon jour={jour} />}
        {etape === TEXTE && <><Texte de={jour.source} mots /><Explication de={jour.source} /><Signaler de={jour.source} /></>}
        {etape === 2 && <Pratique jour={jour} />}
        {question && <Questionner q={question} choix={choix} choisir={choisir} />}
      </div>
      <div className="foot"><button className={`btn ${clair ? '' : 'or'}`} disabled={!!question && choix === null} onClick={suite}>{dernier ? 'Terminer' : etape === 3 ? 'Question suivante' : 'Continuer'}</button></div>
    </div>
  )
}

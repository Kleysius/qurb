import { useEffect, useRef, useState } from 'react'
import { JOURS } from '../../contenu/jours.ts'
import { sourate } from '../../contenu/sourates.ts'
import type { Jour, Question } from '../../contenu/types.ts'
import { ecart } from '../coeur/dates.ts'
import { avancer, commencer, terminer } from '../coeur/progression.ts'
import { repondreRevision } from '../coeur/revision.ts'
import { aller, useAppli, useEchap } from '../ui/app.tsx'
import { Gestes, useParcours, type Parcours } from '../ui/Gestes.tsx'
import { Memoriser } from '../ui/Memoriser.tsx'
import { Etoile, ICONES, Rosace } from '../ui/ornements.tsx'
import { Explication, Signaler, Sources, Texte } from '../ui/Source.tsx'
import { KAABA } from './Kaaba.tsx'
import { SceneDuLieu } from './Lieu.tsx'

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

function Pratique({ jour, parcours }: { jour: Jour; parcours: Parcours }) {
  const p = jour.pratique
  return (
    <>
      <h1>{p.titre}</h1>
      <p className="consigne">{p.consigne}</p>
      {p.type === 'prier' ? <Gestes positions={p.positions} parcours={parcours} /> : <Memoriser s={p.sourate} versets={p.versets} cacher={p.type === 'reviser'} evaluer={p.type === 'reviser'} />}
    </>
  )
}

function Questionner({ q, choix, choisir }: { q: Question; choix: number | null; choisir(i: number): void }) {
  return (
    <>
      <h1>{q.q}</h1>
      <div className="opts">{q.choix.map((c, i) => <button key={c} aria-disabled={choix !== null} className={choix === null ? '' : i === q.bonne ? 'ok' : i === choix ? 'no choisi' : 'no'} onClick={() => { if (choix === null) choisir(i) }}>{c}</button>)}</div>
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
  /* La version courte n'a pas d'étape gardée, mais finie après minuit elle reste celle de la veille. */
  const [debut] = useState(auj)
  const [etape, poser] = useState(() => (courte ? TEXTE : suivie && etat.enCours?.jour === n ? Math.min(etat.enCours.etape, ETAPES.length - 1) : 0))
  const [choix, choisir] = useState<number | null>(null)
  const [fini, finir] = useState(false)
  const gestes = jour.pratique.type === 'prier' ? jour.pratique.positions.length : 0
  const parcours = useParcours(gestes || 1)
  const corps = useRef<HTMLDivElement>(null)
  const monte = useRef(true)
  useEffect(() => { monte.current = true; return () => { monte.current = false } }, [])

  useEffect(() => { if (suivie) void changer((e) => commencer(e, n, auj)) }, [])
  useEffect(() => { corps.current?.scrollTo(0, 0); corps.current?.focus({ preventScroll: true }) }, [etape])
  useEchap(() => aller('', true))

  const suite = async () => {
    if (!courte && etape < ETAPES.length - 1) {
      poser(etape + 1); choisir(null)
      if (suivie) await changer((e) => avancer(e, etape + 1))
      return
    }
    const faite = await changer((e) => {
      const f = terminer(e, n, courte && ecart(debut, auj) === 1 ? debut : auj, jour.version, courte), id = apprise(jour)
      return id && !courte && !f.revisions[id] ? repondreRevision(f, id, true, auj) : f
    })
    /* Fermée pendant l'écriture, la séance ne lance plus sa fin par-dessus l'accueil. */
    if (faite && monte.current) { finir(true); surFin(n) }
  }

  if (fini) return (
    <div className="fin" role="dialog" aria-label="Séance terminée">
      <div className="pied">
      <h1>{relecture ? 'Relue, en entier' : aCompleter ? 'Séance complète' : 'Une lumière de plus'}</h1>
      <p>{relecture ? `Le jour ${n} reste allumé.` : aCompleter ? `Ta journée ${n} est faite en entier.` : `Ta journée ${n} est terminée.`}</p>
      <p className="act"><b>À vivre aujourd'hui</b>{jour.action}</p>
      <button className="btn or" autoFocus onClick={() => aller('', true)}>Revenir à l'accueil</button>
      </div>
    </div>
  )

  /* Un seul bouton pour avancer : d'une position à l'autre, puis à la suite de la séance. */
  const prier = !courte && etape === 2 && gestes > 0, encore = prier && !parcours.tout
  const avance = () => {
    if (encore) { parcours.vers(parcours.i + 1); corps.current?.scrollTo(0, 0); return }
    if (prier && parcours.arrive()) return
    parcours.enchainer(false)
    void suite()
  }
  const clair = etape === 0, question = etape >= 3 ? jour.questions[etape - 3]! : null
  const dernier = courte || etape === ETAPES.length - 1
  return (
    <div className={`sess ${clair ? '' : 'sombre'}`} role="dialog" aria-label={`Séance du jour ${n}`}>
      <div className="bar">
        <button className="x" onClick={() => aller('', true)} aria-label="Fermer la séance"><ICONES.fermer /></button>
        {courte ? <span className="steps" /> : <div className="steps" aria-hidden="true">{ETAPES.map((t, i) => <Etoile key={t} className={i <= etape ? 'on' : ''} />)}</div>}
        <span className="n">{ETAPES[etape]}</span>
      </div>
      <div className={`body ${clair ? 'lecon' : ''} ${jour.lieu ? 'avec-lieu' : ''} ${prier ? 'prier' : ''}`} ref={corps} tabIndex={-1} key={etape}>
        {clair && (jour.lieu ? <SceneDuLieu de={KAABA} /> : <div className="dome"><Rosace /></div>)}
        {corrigee && clair && <p className="corrige">Cette journée a été corrigée depuis ta lecture.</p>}
        {etape === 0 && <Lecon jour={jour} />}
        {etape === TEXTE && <><Texte de={jour.source} mots /><Explication de={jour.source} /><Signaler de={jour.source} /></>}
        {etape === 2 && <Pratique jour={jour} parcours={parcours} />}
        {question && <Questionner q={question} choix={choix} choisir={choisir} />}
      </div>
      <div className="foot"><button className={`btn ${clair ? '' : 'or'}`} disabled={!!question && choix === null} onClick={avance}>{encore ? 'Position suivante' : dernier ? 'Terminer' : etape === 3 ? 'Question suivante' : 'Continuer'}</button></div>
    </div>
  )
}

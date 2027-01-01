import { useEffect, useRef, useState } from 'react'
import { ABLUTIONS } from '../../contenu/ablutions.ts'
import { JOURS } from '../../contenu/jours.ts'
import { POSITIONS } from '../../contenu/priere.ts'
import { sourate } from '../../contenu/sourates.ts'
import { nomCourt } from '../../contenu/index.ts'
import type { Jour, Question } from '../../contenu/types.ts'
import { ecart } from '../coeur/dates.ts'
import type { Etat } from '../coeur/etat.ts'
import { avancer, commencer, terminer } from '../coeur/progression.ts'
import { questionDe, rappelDu, repondreRappel } from '../coeur/rappel.ts'
import { repondreRevision } from '../coeur/revision.ts'
import { aller, useAppli, useEchap } from '../ui/app.tsx'
import { Gestes, useParcours, type Parcours } from '../ui/Gestes.tsx'
import { Memoriser } from '../ui/Memoriser.tsx'
import { Ordre } from '../ui/Ordre.tsx'
import { Etoile, ICONES, Rosace } from '../ui/ornements.tsx'
import { Explication, lier, Signaler, Sources, Texte } from '../ui/Source.tsx'
import { KAABA } from './Kaaba.tsx'
import { SceneDuLieu } from './Lieu.tsx'

const ETAPES = ['Leçon', 'Texte', 'Pratique', 'Question 1', 'Question 2']
const TEXTE = 1
/** La première semaine se vit sans rappel. */
const SANS_RAPPEL = 7

function Lecon({ jour }: { jour: Jour }) {
  return (
    <>
      <h1>{jour.titre}</h1>
      {jour.lecon.map((p) => <p key={p.texte} className="par">{lier(p.texte)}</p>)}
      <Sources refs={jour.lecon.map((p) => p.appui)} />
      <p className="note">Commentaire de Qurb, rédigé avec une IA à partir de ces textes, sans relecture par un imam. Le texte source vient juste après.</p>
    </>
  )
}

interface Exercice { jour: Jour; parcours: Parcours; place: number; placer(n: number): void }
function Pratique({ jour, parcours, place, placer }: Exercice) {
  const p = jour.pratique
  return (
    <>
      <h1>{p.titre}</h1>
      {'consigne' in p && <p className="consigne">{p.consigne}</p>}
      {p.type === 'prier' && <Gestes etapes={p.positions.map((i) => POSITIONS[i]!)} parcours={parcours} />}
      {p.type === 'ablutions' && <Gestes etapes={p.etapes.map((i) => ABLUTIONS[i]!)} parcours={parcours} />}
      {p.type === 'ordonner' && <><Ordre etapes={p.etapes} place={place} placer={placer} />{place === p.etapes.length && <Sources refs={[p.source]} />}</>}
      {(p.type === 'memoriser' || p.type === 'reviser') && <Memoriser s={p.sourate} versets={p.versets} cacher={p.type === 'reviser'} evaluer={p.type === 'reviser'} />}
    </>
  )
}

/** `tour` décale les réponses : une question revue ne se reconnaît pas à la place de la bonne. */
interface Posee { q: Question; tour: number; intro?: string; jour?: number }
function Questionner({ posee: { q, tour, intro }, choix, choisir }: { posee: Posee; choix: number | null; choisir(i: number): void }) {
  return (
    <>
      {intro && <p className="intro">{intro}</p>}
      <h1>{lier(q.q)}</h1>
      <div className="opts">{q.choix.map((_, k) => (k + tour) % q.choix.length).map((i) => <button key={i} aria-disabled={choix !== null} className={choix === null ? '' : i === q.bonne ? 'ok' : i === choix ? 'no choisi' : 'no'} onClick={() => { if (choix === null) choisir(i) }}>{lier(q.choix[i]!)}</button>)}</div>
      <div role="status">{choix !== null && <p className="why"><b>{choix === q.bonne ? 'Exact.' : `Pas tout à fait. La réponse : ${q.choix[q.bonne]}.`}</b> {lier(q.correction)}</p>}</div>
      {choix !== null && <Sources refs={[q.source]} />}
    </>
  )
}

/** Les questions qui font la pratique : des situations, ou une question sur chaque jour de la semaine. */
const serieDe = (jour: Jour, etat: Etat): Posee[] => {
  const p = jour.pratique
  if (p.type === 'situations') return p.questions.map((q, i, l) => ({ q, tour: 0, intro: `${p.titre} ${i + 1} sur ${l.length}` }))
  if (p.type === 'halte') return p.jours.map((n, i, l) => ({ q: JOURS[n - 1]!.questions[questionDe(etat, n)]!, tour: 1, intro: `${p.titre}, ${i + 1} sur ${l.length}. Jour ${n}, ${nomCourt(JOURS[n - 1]!.source)}`, jour: n }))
  return []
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
  /* Un jour passé, redemandé à l'ouverture d'une nouvelle journée. Une seule question, une seule fois. La halte révise déjà la semaine. */
  const [rappel, rappeler] = useState<Posee | null>(() => {
    const r = n > SANS_RAPPEL && jour.pratique.type !== 'halte' && suivie && !etat.jours[n] && etat.enCours?.jour !== n ? rappelDu(etat, auj) : null, j = r && JOURS[r - 1]
    return r && j ? { q: j.questions[questionDe(etat, r)]!, tour: 1 + (etat.rappels?.[r]?.palier ?? 0) % 2, intro: `Te souviens-tu ? Jour ${r}, ${nomCourt(j.source)}`, jour: r } : null
  })
  const [serie] = useState(() => serieDe(jour, etat))
  const [rang, avancerSerie] = useState(0)
  /* Une erreur est expliquée, puis la question revient une fois, à la fin. */
  const [fautes, noter] = useState<Posee[]>([])
  const [reprise, reprendre] = useState(-1)
  const [place, placer] = useState(0)
  const p = jour.pratique
  const gestes = p.type === 'prier' ? p.positions.length : p.type === 'ablutions' ? p.etapes.length : 0
  const parcours = useParcours(gestes || 1, p.type === 'ablutions' && p.deTete)
  const ecran = rappel ? 'rappel' : reprise >= 0 ? `reprise-${reprise}` : etape === 2 ? `2-${rang}` : String(etape)
  const corps = useRef<HTMLDivElement>(null)
  const monte = useRef(true)
  useEffect(() => { monte.current = true; return () => { monte.current = false } }, [])

  useEffect(() => { if (suivie) void changer((e) => commencer(e, n, auj)) }, [])
  useEffect(() => { corps.current?.scrollTo(0, 0); corps.current?.focus({ preventScroll: true }) }, [ecran])
  /* Un double appui ne saute pas l'écran qui vient d'apparaître. */
  const tropTot = useRef(false)
  useEffect(() => { tropTot.current = true; const t = setTimeout(() => { tropTot.current = false }, 300); return () => clearTimeout(t) }, [ecran, parcours.cachee])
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

  /* La version courte saute la pratique : la halte la propose de nouveau. */
  const passees = p.type === 'halte' && !courte ? p.jours.filter((k) => etat.jours[k]?.courte) : []
  if (fini) return (
    <div className="fin" role="dialog" aria-label="Séance terminée">
      <div className="pied">
      <h1>{relecture ? 'Relue, en entier' : aCompleter ? 'Séance complète' : 'Une lumière de plus'}</h1>
      <p>{relecture ? `Le jour ${n} reste allumé.` : aCompleter ? `Ta journée ${n} est faite en entier.` : `Ta journée ${n} est terminée.`}</p>
      <p className="act"><b>À vivre aujourd'hui</b>{jour.action}</p>
      {passees.length > 0 && <div className="act"><b>Si tu veux, ces journées t'attendent en entier</b>{passees.map((k) => <button key={k} className="lien clair" onClick={() => aller(`seance/${k}`)}>Jour {k}, {JOURS[k - 1]!.titre}</button>)}</div>}
      <button className="btn or" autoFocus onClick={() => aller('', true)}>Revenir à l'accueil</button>
      </div>
    </div>
  )

  /* Un seul bouton pour avancer : d'une position à l'autre, puis à la suite de la séance. */
  const pratique = !courte && !rappel && etape === 2, prier = pratique && gestes > 0, encore = prier && (parcours.cachee || !parcours.tout)
  const ordonner = pratique && p.type === 'ordonner' && place < p.etapes.length
  const posee: Posee | null = rappel ?? (reprise >= 0 ? { q: fautes[reprise]!.q, tour: fautes[reprise]!.tour + 1, intro: `Encore une fois, pour la retenir. ${reprise + 1} sur ${fautes.length}` } : etape >= 3 ? { q: jour.questions[etape - 3]!, tour: 0 } : pratique ? serie[rang] ?? null : null)
  const repondre = (i: number) => {
    choisir(i)
    const q = posee!.q, su = i === q.bonne, passe = posee!.jour
    if (!su && !rappel && reprise < 0) noter([...fautes, posee!])
    if (passe && !relecture) void changer((e) => repondreRappel(e, passe, su, auj))
  }
  const avance = () => {
    if (tropTot.current) return
    if (rappel) { rappeler(null); choisir(null); return }
    if (pratique && rang < serie.length - 1) { avancerSerie(rang + 1); choisir(null); return }
    if (!courte && etape === ETAPES.length - 1 && reprise < fautes.length - 1) { reprendre(reprise + 1); choisir(null); return }
    if (encore) { if (parcours.cachee) parcours.montrer(); else parcours.vers(parcours.i + 1); corps.current?.scrollTo(0, 0); return }
    if (prier && parcours.arrive()) return
    parcours.enchainer(false)
    void suite()
  }
  const clair = etape === 0 && !rappel
  const dernier = courte || (etape === ETAPES.length - 1 && reprise >= fautes.length - 1)
  const libelle = rappel ? 'Commencer la leçon' : encore ? (parcours.cachee ? 'Vérifier' : p.type === 'prier' ? 'Position suivante' : 'Étape suivante') : dernier && !(posee && choix === null) ? 'Terminer' : posee && !(etape === ETAPES.length - 1 && choix === null) && (etape !== 2 || rang < serie.length - 1) ? 'Question suivante' : 'Continuer'
  return (
    <div className={`sess ${clair ? '' : 'sombre'}`} role="dialog" aria-label={`Séance du jour ${n}`}>
      <div className="bar">
        <button className="x" onClick={() => aller('', true)} aria-label="Fermer la séance"><ICONES.fermer /></button>
        {courte ? <span className="steps" /> : <div className="steps" aria-hidden="true">{ETAPES.map((t, i) => <Etoile key={t} className={!rappel && i <= etape ? 'on' : ''} />)}</div>}
        <span className="n">{rappel ? 'Rappel' : reprise >= 0 ? 'À revoir' : ETAPES[etape]}</span>
      </div>
      <div className={`body ${clair ? 'lecon' : ''} ${jour.lieu ? 'avec-lieu' : ''} ${prier || (pratique && p.type === 'ordonner') ? 'prier' : ''}`} ref={corps} tabIndex={-1} key={ecran}>
        {clair && (jour.lieu ? <SceneDuLieu de={KAABA} /> : <div className="dome"><Rosace /></div>)}
        {corrigee && clair && <p className="corrige">Cette journée a été corrigée depuis ta lecture.</p>}
        {clair && <Lecon jour={jour} />}
        {etape === TEXTE && <><Texte de={jour.source} mots /><Explication de={jour.source} /><Signaler de={jour.source} /></>}
        {posee ? <Questionner posee={posee} choix={choix} choisir={repondre} /> : pratique && <Pratique jour={jour} parcours={parcours} place={place} placer={placer} />}
      </div>
      <div className="foot"><button className={`btn ${clair ? '' : 'or'}`} disabled={(!!posee && choix === null) || ordonner} onClick={avance}>{libelle}</button></div>
    </div>
  )
}

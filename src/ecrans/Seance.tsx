import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import { ABLUTIONS } from '../../contenu/ablutions.ts'
import { LECONS } from '../../contenu/lecons.ts'
import { POSITIONS } from '../../contenu/priere.ts'
import { sourate } from '../../contenu/sourates.ts'
import { nomCourt } from '../../contenu/index.ts'
import { ORDRE } from '../../contenu/rubriques.ts'
import type { Lecon, Question } from '../../contenu/types.ts'
import { cleLecon, estFavori, garderFavori } from '../coeur/favoris.ts'
import { avancer, conseil, entiere, nombreFaits, relire, terminer } from '../coeur/progression.ts'
import { passerRappel, questionDe, rappelDu, repondreRappel } from '../coeur/rappel.ts'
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
const TEXTE = 1, PRATIQUE = 2, DERNIERE = ETAPES.length - 1
/** Après la dernière étape, les questions manquées reviennent une fois. */
const REPRISE = ETAPES.length
/** Les premières leçons se vivent sans question de révision. */
const SANS_RAPPEL = 7

function Commentaire({ lecon, corrigee }: { lecon: Lecon; corrigee: boolean }) {
  return (
    <>
      <h1>{lecon.titre}</h1>
      {corrigee && <p className="corrige">Cette leçon a été corrigée ou complétée depuis ta lecture.</p>}
      {lecon.commentaire.map((p) => <p key={p.texte} className="par">{lier(p.texte)}</p>)}
      <Sources refs={lecon.commentaire.map((p) => p.appui)} />
      <p className="note">Commentaire de Qurb, rédigé avec une IA à partir de ces textes, sans relecture par un imam. Le texte source vient juste après.</p>
    </>
  )
}

interface Exercice { lecon: Lecon; parcours: Parcours; place: number; placer(n: number): void; rang: number }
function Pratique({ lecon, parcours, place, placer, rang }: Exercice) {
  const { etat } = useAppli()
  const p = lecon.pratique, avant = lecon.avant && !etat.lecons[lecon.avant] ? LECONS[lecon.avant - 1] : undefined, temps = p.type === 'moment' ? p.temps[rang] : undefined
  return (
    <>
      <h1>{p.titre}</h1>
      {'consigne' in p && !rang && <p className="consigne">{p.consigne}</p>}
      {avant && <p className="consigne avant">Avant, si besoin : <button className="lien" onClick={() => aller(`seance/${avant.n}`, true)}>{avant.titre}</button></p>}
      {p.type === 'prier' && <Gestes etapes={p.positions.map((i) => POSITIONS[i]!)} parcours={parcours} />}
      {p.type === 'ablutions' && <Gestes etapes={p.etapes.map((i) => ABLUTIONS[i]!)} parcours={parcours} />}
      {p.type === 'ordonner' && <><Ordre etapes={p.etapes} place={place} placer={placer} />{place === p.etapes.length && <Sources refs={[p.source]} />}</>}
      {temps && p.type === 'moment' && <><div className="paroles temps"><p className="intro">{rang + 1} sur {p.temps.length}</p><h2>{temps.titre}</h2><p>{lier(temps.texte)}</p></div><Sources refs={[temps.appui]} /></>}
      {(p.type === 'memoriser' || p.type === 'reviser') && <Memoriser s={p.sourate} versets={p.versets} cacher={p.type === 'reviser'} evaluer={p.type === 'reviser'} />}
    </>
  )
}

/** `tour` décale les réponses : une question revue ne se reconnaît pas à la place de la bonne. */
interface Posee { q: Question; tour: number; intro?: string }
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

const situations = (l: Lecon) => (l.pratique.type === 'situations' ? l.pratique.questions : [])
/** Toutes les questions d'une leçon. Leur place ici est ce qu'on garde d'une question manquée. */
const questionsDe = (l: Lecon): Question[] => [...l.questions, ...situations(l)]

const apprise = (l: Lecon) => (l.pratique.type === 'memoriser' && l.pratique.versets.length === sourate(l.pratique.sourate).versets ? String(l.pratique.sourate) : null)

export function Seance({ n, surFin }: { n: number; surFin(breve: boolean): void }) {
  const { etat, auj, changer, retour } = useAppli(), fermer = () => aller(retour, true)
  const lecon = LECONS[n - 1]!, questions = questionsDe(lecon)
  const [dejaFaite] = useState(() => !!etat.lecons[n])
  /* Relire une leçon finie ne change rien à ce qui est gardé. Une ancienne version courte, elle, se complète. */
  const [relecture] = useState(() => entiere(etat, n))
  const [corrigee] = useState(() => !!etat.lecons[n] && etat.lecons[n].contenu < lecon.version)
  const [gardee] = useState(() => (relecture ? undefined : etat.enCours[n]))
  const [etape, poser] = useState(() => Math.min(gardee?.etape ?? 0, DERNIERE))
  const [choix, choisir] = useState<number | null>(null)
  const [fini, finir] = useState(false)
  /* Une leçon passée, redemandée à l'ouverture d'une nouvelle. Une seule question, qui peut se passer. */
  const [rappel, rappeler] = useState<Posee & { lecon: number } | null>(() => {
    const r = !dejaFaite && !gardee && nombreFaits(etat) >= SANS_RAPPEL ? rappelDu(etat, auj) : null, l = r && LECONS[r - 1]
    return r && l ? { q: l.questions[questionDe(etat, r)]!, tour: 1 + (etat.rappels[r]?.palier ?? 0) % 2, intro: `Te souviens-tu ? ${nomCourt(l.source)}`, lecon: r } : null
  })
  /* Une erreur est expliquée, puis la question revient une fois, à la fin, même si la leçon a été fermée entre-temps. */
  const [fautes, noter] = useState<number[]>(() => gardee?.fautes?.filter((i) => questions[i]) ?? [])
  /* Combien de questions reviennent, une fois la reprise commencée. */
  const [aRevoir, reprendre] = useState(() => (gardee?.etape === REPRISE ? fautes.length : 0))
  const [place, placer] = useState(0)
  const p = lecon.pratique
  const serie = p.type === 'situations' ? p.questions.length : p.type === 'moment' ? p.temps.length : 1
  const [rang, avancerSerie] = useState(() => (gardee?.etape === PRATIQUE ? Math.min(gardee.rang ?? 0, serie - 1) : 0))
  const gestes = p.type === 'prier' ? p.positions.length : p.type === 'ablutions' ? p.etapes.length : 0
  const parcours = useParcours(gestes || 1, p.type === 'ablutions' && p.deTete)
  const ecran = rappel ? 'rappel' : aRevoir ? `reprise-${fautes.length}` : etape === PRATIQUE ? `${PRATIQUE}-${rang}` : String(etape)
  const corps = useRef<HTMLDivElement>(null)
  const monte = useRef(true)
  useEffect(() => { monte.current = true; return () => { monte.current = false } }, [])

  useEffect(() => { corps.current?.scrollTo(0, 0); corps.current?.focus({ preventScroll: true }) }, [ecran])
  /* Un double appui ne saute pas l'écran qui vient d'apparaître. On compare l'heure de l'appui à celle de l'affichage :
     sur un téléphone lent, le second appui peut n'être traité que bien après. */
  const apparu = useRef(Infinity)
  useLayoutEffect(() => {
    apparu.current = Infinity
    let id = requestAnimationFrame(() => { id = requestAnimationFrame(() => { apparu.current = performance.now() }) })
    return () => cancelAnimationFrame(id)
  }, [ecran, parcours.cachee, fini])
  const tropTot = (e: MouseEvent) => e.timeStamp < apparu.current + 300
  /* Sans défiler : en grand texte, la fin s'ouvre sur son titre, pas sur ses boutons. */
  const sortie = useRef<HTMLButtonElement>(null)
  useEffect(() => { if (fini) sortie.current?.focus({ preventScroll: true }) }, [fini])
  useEchap(fermer)

  const garder = (plus: Parameters<typeof avancer>[3]) => { if (!relecture) void changer((e) => avancer(e, n, auj, plus)) }
  const suite = async () => {
    if (etape < DERNIERE) { poser(etape + 1); avancerSerie(0); choisir(null); garder({ etape: etape + 1 }); return }
    /* La première leçon de la journée a sa grande animation ; les suivantes, une brève. */
    const breve = dejaFaite || Object.values(etat.lecons).some((l) => l.fait === auj)
    const faite = await changer((e) => {
      if (relecture) return relire(e, n, lecon.version)
      const f = terminer(e, n, auj, lecon.version), id = apprise(lecon)
      return id && !f.revisions[id] ? repondreRevision(f, id, true, auj) : f
    })
    /* Fermée pendant l'écriture, la leçon ne lance plus sa fin par-dessus l'accueil. */
    if (faite && monte.current) { finir(true); surFin(breve) }
  }

  if (fini) {
    const c = conseil(etat, ORDRE)
    /* Pendant l'animation, les boutons encore invisibles ne répondent pas. */
    const partir = (e: MouseEvent, vers: string) => { if (!tropTot(e) && +getComputedStyle(e.currentTarget.parentElement!).opacity > 0.5) aller(vers, true) }
    return (
      <div className={`fin ${c ? 'suivie' : ''}`} role="dialog" aria-label="Leçon terminée">
        <div className="pied">
          <h1>{relecture ? 'Relue, en entier' : dejaFaite ? 'Complète, maintenant' : 'Une lumière de plus'}</h1>
          {(dejaFaite || !c) && <p>{dejaFaite ? 'Sa lumière était déjà allumée.' : 'Cette leçon se rouvre quand tu veux.'}</p>}
          <p className="act"><b>À vivre</b>{lecon.action}</p>
          {c && <p className="act"><b>{c.reprise ? 'Déjà commencée' : 'Ensuite, si tu veux'}</b>{LECONS[c.lecon - 1]!.titre}</p>}
          <div className={c ? 'deux' : ''}>
            <button className={`btn ${c ? 'line' : 'or'}`} ref={sortie} onClick={(e) => partir(e, c ? retour : '')}>{c ? "M'arrêter là" : "Revenir à l'accueil"}</button>
            {c && <button className="btn or" onClick={(e) => partir(e, `seance/${c.lecon}`)}>{c.reprise ? 'Reprendre' : 'Continuer'}</button>}
          </div>
        </div>
      </div>
    )
  }

  /* Un seul bouton pour avancer : d'une position à l'autre, puis à la suite de la leçon. */
  const pratique = !rappel && !aRevoir && etape === PRATIQUE, prier = pratique && gestes > 0, encore = prier && (parcours.cachee || !parcours.tout)
  const ordonner = pratique && p.type === 'ordonner' && place < p.etapes.length
  /* La question à l'écran, par sa place dans la leçon. */
  const indice = aRevoir ? fautes[0]! : etape > PRATIQUE ? etape - PRATIQUE - 1 : pratique && p.type === 'situations' ? lecon.questions.length + rang : -1
  const intro = aRevoir ? `Encore une fois, pour la retenir. ${aRevoir - fautes.length + 1} sur ${aRevoir}` : pratique ? `${p.titre} ${rang + 1} sur ${serie}` : undefined
  /* Le titre de la leçon rappelée donne parfois la réponse : il n'arrive qu'après elle. */
  const posee: Posee | null = rappel ? (choix === null ? rappel : { ...rappel, intro: `${LECONS[rappel.lecon - 1]!.titre}, ${nomCourt(LECONS[rappel.lecon - 1]!.source)}` }) : (indice >= 0 ? { q: questions[indice]!, tour: aRevoir ? 1 : 0, intro } : null)
  const attend = !!posee && choix === null
  const repondre = (i: number) => {
    choisir(i)
    const su = i === posee!.q.bonne
    if (rappel) { void changer((e) => repondreRappel(e, rappel.lecon, su, auj)); return }
    if (su || aRevoir || fautes.includes(indice)) return
    const f = [...fautes, indice]
    noter(f); garder({ fautes: f })
  }
  const avance = (e: MouseEvent) => {
    if (tropTot(e)) return
    if (rappel) { if (choix === null) void changer((e) => passerRappel(e, rappel.lecon, auj)); rappeler(null); choisir(null); return }
    if (pratique && rang < serie - 1) { avancerSerie(rang + 1); choisir(null); garder({ rang: rang + 1 }); return }
    if (!aRevoir && etape === DERNIERE && fautes.length) { reprendre(fautes.length); choisir(null); garder({ etape: REPRISE }); return }
    if (aRevoir && fautes.length > 1) { const f = fautes.slice(1); noter(f); choisir(null); garder({ fautes: f }); return }
    if (encore) { if (parcours.cachee) parcours.montrer(); else parcours.vers(parcours.i + 1); corps.current?.scrollTo(0, 0); return }
    if (prier && parcours.arrive()) return
    parcours.enchainer(false)
    void suite()
  }
  const clair = etape === 0 && !rappel
  const dernier = aRevoir ? fautes.length === 1 : etape === DERNIERE && !fautes.length
  /* Une autre question suit celle-ci. */
  const question = !!posee && !dernier && !(etape === DERNIERE && choix === null) && !(pratique && rang === serie - 1)
  const libelle = rappel ? (attend ? 'Passer cette question' : 'Commencer la leçon') : encore ? (parcours.cachee ? 'Vérifier' : p.type === 'prier' ? 'Position suivante' : 'Étape suivante') : dernier && !attend ? 'Terminer' : question ? 'Question suivante' : 'Continuer'
  const cle = cleLecon(n), garde = estFavori(etat, cle)
  return (
    <div className={`sess ${clair ? '' : 'sombre'}`} role="dialog" aria-label={`Leçon : ${lecon.titre}`}>
      <div className="bar">
        <button className="x" onClick={fermer} aria-label="Fermer la leçon"><ICONES.fermer /></button>
        <div className="steps" aria-hidden="true">{ETAPES.map((t, i) => <Etoile key={t} className={!rappel && i <= etape ? 'on' : ''} />)}</div>
        <span className="n">{rappel ? 'Rappel' : aRevoir ? 'À revoir' : ETAPES[etape]}</span>
        <button className="x signet" aria-pressed={garde} aria-label="Garder dans tes favoris" onClick={() => void changer((e) => garderFavori(e, cle, !garde))}><ICONES.signet /></button>
      </div>
      <div className={`body ${clair ? 'lecon' : ''} ${lecon.lieu ? 'avec-lieu' : ''} ${prier || (pratique && p.type === 'ordonner') ? 'prier' : ''}`} ref={corps} tabIndex={-1} key={ecran}>
        {clair && (lecon.lieu ? <SceneDuLieu de={KAABA} /> : <div className="dome"><Rosace /></div>)}
        {clair && <Commentaire lecon={lecon} corrigee={corrigee} />}
        {etape === TEXTE && <><Texte de={lecon.source} mots /><Explication de={lecon.source} /><Signaler de={lecon.source} /></>}
        {posee ? <Questionner posee={posee} choix={choix} choisir={repondre} /> : pratique && <Pratique lecon={lecon} parcours={parcours} place={place} placer={placer} rang={rang} />}
      </div>
      <div className="foot"><button className={`btn ${rappel && attend ? 'line' : clair ? '' : 'or'}`} disabled={(attend && !rappel) || ordonner} onClick={avance}>{libelle}</button></div>
    </div>
  )
}

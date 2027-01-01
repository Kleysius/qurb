import { JOURS } from '../../contenu/jours.ts'
import { sourate } from '../../contenu/sourates.ts'
import { ecart } from '../coeur/dates.ts'
import { nombreFaits, situation } from '../coeur/progression.ts'
import { revisionsDues } from '../coeur/revision.ts'
import { aller, useAppli } from '../ui/app.tsx'
import { Heure, PRIERES } from '../ui/ornements.tsx'

const Ligne = ({ titre, sous, duree, vers }: { titre: string; sous: string; duree: string; vers: string }) => (
  <button className="row" onClick={() => aller(vers)}><span><b>{titre}</b><small>{sous}</small></span><span className="go">{duree}</span></button>
)

export function Aujourdhui() {
  const { etat, auj, sombre, changer } = useAppli()
  const s = situation(etat, auj, JOURS.length), faits = nombreFaits(etat)
  const precedent = s.type === 'demain' ? s.jour - 1 : s.jour
  const jour = JOURS[s.jour - 1]!, courte = etat.jours[precedent]?.courte
  const reprise = s.type === 'seance' && etat.enCours?.jour === s.jour && etat.enCours.etape > 0
  const derniere = Object.values(etat.jours).map((j) => j.fait).sort().at(-1)
  const absence = s.type === 'seance' && derniere ? ecart(derniere, auj) : 0
  const dues = revisionsDues(etat, auj).filter((id) => sourate(+id)).slice(0, 2)
  const prieres = etat.prieres[auj] ?? [false, false, false, false, false]
  const cocher = (i: number) => changer((e) => ({ ...e, prieres: { ...e.prieres, [auj]: (e.prieres[auj] ?? [false, false, false, false, false]).map((b, k) => (k === i ? !prieres[i] : b)) } }))
  return (
    <>
      <section className="hero"><div className="pied">
        {s.type === 'seance' && <>
          <h1>{jour.titre}</h1>
          <p className="meta">{absence >= 7 ? `Content de te revoir. Rien n'est perdu : tu en es au jour ${jour.n}.` : `Jour ${jour.n}. ${jour.resume}`}</p>
          <button className="btn or" onClick={() => aller(`seance/${jour.n}`)}>{reprise ? 'Reprendre où tu en étais' : 'Commencer, 10 minutes'}</button>
          <button className="lien clair" onClick={() => aller(`seance/${jour.n}/courte`)}>Peu de temps ? Version de 2 minutes</button>
        </>}
        {s.type !== 'seance' && <>
          <h1>{s.type === 'demain' ? 'À demain, si tu veux' : `Les ${JOURS.length} premières lumières`}</h1>
          <p className="meta">{s.type === 'demain' ? `La séance du jour ${precedent} est terminée.` : 'Tu es à jour. La suite de Qurb arrivera ici même.'}</p>
          <button className="btn or" onClick={() => aller(s.type === 'fini' ? 'moi' : `seance/${precedent}`)}>{s.type === 'fini' ? 'Retrouver tes journées' : courte ? 'Faire la séance complète' : 'Revoir la séance'}</button>
        </>}
      </div></section>
      <div className="nappe">
        <section className="block"><h2>Tes prières aujourd'hui</h2>
          <div className="pray5">{PRIERES.map((p, i) => <button key={p} aria-pressed={prieres[i]} onClick={() => cocher(i)}><Heure i={i} sombre={sombre} />{p}</button>)}</div>
          <p className="note">Touche une prière quand tu l'as faite. C'est pour toi seul.</p>
        </section>
        <section className="block"><h2>Si tu as encore un moment</h2>
          {absence >= 7 && <Ligne titre="Reprendre en douceur" sous={`Relire le jour ${jour.n - 1}, sans rien rattraper`} duree="5 min" vers={`seance/${jour.n - 1}`} />}
          {dues.map((id) => <Ligne key={id} titre={`Réviser ${sourate(+id).nom}`} sous="Cache les mots et récite" duree="2 min" vers={`coran/${id}/memoriser`} />)}
          <Ligne titre="Tourner autour de la Kaaba" sous="En trois dimensions, jusqu'à la Pierre noire" duree="3D" vers="kaaba" />
          <Ligne titre="Découvrir Médine" sous="La mosquée du Prophète ﷺ" duree="3D" vers="medine" />
          {etat.jours[9] && <Ligne titre="Revoir les ablutions" sous="Six gestes, avec un bassin et de l'eau" duree="2 min" vers="priere/ablutions" />}
          <Ligne titre="Revoir les gestes d'une rak'a" sous="Sept positions, en mouvement" duree="3 min" vers="priere" />
          {faits - etat.seancesSauvees >= 7 && <Ligne titre="Garder une copie de ta progression" sous="Un fichier, en cas de changement de téléphone" duree="1 min" vers="moi" />}
        </section>
        <div className="end" />
      </div>
    </>
  )
}

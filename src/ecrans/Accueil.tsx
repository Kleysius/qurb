import { LECONS } from '../../contenu/lecons.ts'
import { ORDRE, rubriqueDe } from '../../contenu/rubriques.ts'
import { sourate } from '../../contenu/sourates.ts'
import { conseil, nombreFaits } from '../coeur/progression.ts'
import { revisionsDues } from '../coeur/revision.ts'
import { aller, useAppli } from '../ui/app.tsx'
import { Ligne } from '../ui/Lecons.tsx'
import { Heure, PRIERES } from '../ui/ornements.tsx'

const AUCUNE = [false, false, false, false, false]

export function Accueil() {
  const { etat, auj, sombre, changer } = useAppli()
  const c = conseil(etat, ORDRE), lecon = c && LECONS[c.lecon - 1]!
  const dues = revisionsDues(etat, auj).filter((id) => sourate(+id)).slice(0, 2), faits = nombreFaits(etat), copier = faits - etat.seancesSauvees >= 7
  const prieres = etat.prieres[auj] ?? AUCUNE
  const cocher = (i: number) => changer((e) => ({ ...e, prieres: { ...e.prieres, [auj]: (e.prieres[auj] ?? AUCUNE).map((b, k) => (k === i ? !prieres[i] : b)) } }))
  return (
    <>
      <section className="hero"><div className="pied">
        {lecon ? <>
          <p className="ou">{rubriqueDe(lecon.n).nom}</p>
          <h1>{lecon.titre}</h1>
          <p className="meta">{lecon.resume}</p>
          <button className="btn or" onClick={() => aller(`seance/${lecon.n}`)}>{c.reprise ? 'Reprendre où tu en étais' : `${faits ? 'Continuer' : 'Commencer'}, 10 minutes`}</button>
          <a className="lien clair" href="#/apprendre">Choisir une autre leçon</a>
        </> : <>
          <h1>Tu as tout lu</h1>
          <p className="meta">D'autres leçons viendront ici. Chacune se rouvre quand tu veux.</p>
          <button className="btn or" onClick={() => aller('apprendre')}>Relire une leçon</button>
        </>}
      </div></section>
      <div className="nappe">
        <section className="block"><h2>Tes prières aujourd'hui</h2>
          <div className="pray5">{PRIERES.map((p, i) => <button key={p} aria-pressed={prieres[i]} onClick={() => cocher(i)}><Heure i={i} sombre={sombre} />{p}</button>)}</div>
          <p className="note">Touche une prière quand tu l'as faite. C'est pour toi seul.</p>
        </section>
        {(dues.length > 0 || copier) && <section className="block"><h2>Si tu as encore un moment</h2>
          {dues.map((id) => <Ligne key={id} titre={`Réviser ${sourate(+id).nom}`} sous="Cache les mots et récite" action="2 min" vers={`coran/${id}/memoriser`} />)}
          {copier && <Ligne titre="Garder une copie de ta progression" sous="Un fichier, en cas de changement de téléphone" action="1 min" vers="moi" />}
        </section>}
        <div className="end" />
      </div>
    </>
  )
}

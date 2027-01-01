import { useRef } from 'react'
import { LECONS } from '../../contenu/lecons.ts'
import { sourate } from '../../contenu/sourates.ts'
import { conseil, nombreFaits } from '../coeur/progression.ts'
import { revisionsDues } from '../coeur/revision.ts'
import { aller, useAppli } from '../ui/app.tsx'
import { Heure, PRIERES } from '../ui/ornements.tsx'

const Ligne = ({ titre, sous, duree, vers }: { titre: string; sous: string; duree: string; vers: string }) => (
  <button className="row" onClick={() => aller(vers)}><span><b>{titre}</b><small>{sous}</small></span><span className="go">{duree}</span></button>
)

export function Accueil() {
  const { etat, auj, sombre, changer } = useAppli()
  const c = conseil(etat, LECONS.length), lecon = c && LECONS[c.lecon - 1]
  const dues = revisionsDues(etat, auj).filter((id) => sourate(+id)).slice(0, 2)
  const prieres = etat.prieres[auj] ?? [false, false, false, false, false]
  const cocher = (i: number) => changer((e) => ({ ...e, prieres: { ...e.prieres, [auj]: (e.prieres[auj] ?? [false, false, false, false, false]).map((b, k) => (k === i ? !prieres[i] : b)) } }))
  const liste = useRef<HTMLHeadingElement>(null)
  /* Le clavier suit le défilement. */
  const voirTout = () => { liste.current?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); liste.current?.focus({ preventScroll: true }) }
  return (
    <>
      <section className="hero"><div className="pied">
        {lecon ? <>
          <h1>{lecon.titre}</h1>
          <p className="meta">{lecon.resume}</p>
          <button className="btn or" onClick={() => aller(`seance/${lecon.n}`)}>{c.reprise ? 'Reprendre où tu en étais' : 'Commencer, 10 minutes'}</button>
        </> : <>
          <h1>Tout est allumé</h1>
          <p className="meta">Tu as terminé chaque leçon. D'autres viendront ici. Toutes se rouvrent quand tu veux.</p>
          <button className="btn or" onClick={() => aller('moi')}>Retrouver tes leçons</button>
        </>}
        <button className="lien clair" onClick={voirTout}>{lecon ? 'Choisir une autre leçon' : 'Voir toutes les leçons'}</button>
      </div></section>
      <div className="nappe">
        <section className="block"><h2>Tes prières aujourd'hui</h2>
          <div className="pray5">{PRIERES.map((p, i) => <button key={p} aria-pressed={prieres[i]} onClick={() => cocher(i)}><Heure i={i} sombre={sombre} />{p}</button>)}</div>
          <p className="note">Touche une prière quand tu l'as faite. C'est pour toi seul.</p>
        </section>
        <section className="block toutes"><h2 ref={liste} tabIndex={-1}>Toutes les leçons</h2>
          <p className="note">Elles s'ouvrent dans l'ordre que tu veux.</p>
          {LECONS.map((l) => <Ligne key={l.n} titre={l.titre} sous={l.resume} duree={etat.enCours[l.n] ? 'Reprendre' : etat.lecons[l.n] ? 'Relire' : 'Ouvrir'} vers={`seance/${l.n}`} />)}
        </section>
        <section className="block"><h2>Si tu as encore un moment</h2>
          {dues.map((id) => <Ligne key={id} titre={`Réviser ${sourate(+id).nom}`} sous="Cache les mots et récite" duree="2 min" vers={`coran/${id}/memoriser`} />)}
          <Ligne titre="Tourner autour de la Kaaba" sous="En trois dimensions, jusqu'à la Pierre noire" duree="3D" vers="kaaba" />
          <Ligne titre="Découvrir Médine" sous="La mosquée du Prophète ﷺ" duree="3D" vers="medine" />
          <Ligne titre="Les gestes des ablutions" sous="Six gestes, avec un bassin et de l'eau" duree="2 min" vers="priere/ablutions" />
          <Ligne titre="Les gestes d'une rak'a" sous="Sept positions, en mouvement" duree="3 min" vers="priere" />
          {nombreFaits(etat) - etat.seancesSauvees >= 7 && <Ligne titre="Garder une copie de ta progression" sous="Un fichier, en cas de changement de téléphone" duree="1 min" vers="moi" />}
        </section>
        <div className="end" />
      </div>
    </>
  )
}

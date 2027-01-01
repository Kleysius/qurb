import { useState } from 'react'
import { coran } from '../../contenu/index.ts'
import { JOURS } from '../../contenu/jours.ts'
import { SOURATES } from '../../contenu/sourates.ts'
import { RECITATEURS, type Recitateur } from '../coeur/audio.ts'
import type { Etat } from '../coeur/etat.ts'
import { nombreFaits } from '../coeur/progression.ts'
import { stockageDurable } from '../coeur/stockage.ts'
import { aller, useAppli } from '../ui/app.tsx'
import { Arche } from '../ui/ornements.tsx'
import { Restaurer, Sauvegarder } from '../ui/Sauvegarde.tsx'

const ETAPES = ['Revenir', 'Prier', 'Coran', 'Prophète', 'Exemple', 'Prophètes', 'Le cœur', 'Caractère', 'Jeûne', 'Invoquer', 'Quotidien', 'Continuer']
const THEMES = [['auto', 'Automatique'], ['clair', 'Clair'], ['sombre', 'Sombre']] as const
const date = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' })
const LIMITES = [
  'Les leçons sont des commentaires rédigés avec une IA, à partir du verset ou du hadith affiché. Aucun imam ne les a relues.',
  'Les versets, les hadiths et leurs explications sont repris sans modification, avec leur référence et leur version.',
  'Qurb ne donne pas d’avis religieux. Pour une question sur ta pratique, demande à un imam.',
]
export const Limites = () => <ul className="limites">{LIMITES.map((l) => <li key={l}>{l}</li>)}</ul>

export function ChoixTheme() {
  const { etat, changer } = useAppli()
  return <div className="seg" role="group" aria-label="Apparence">{THEMES.map(([t, nom]) => <button key={t} aria-pressed={etat.reglages.theme === t} onClick={() => changer((e) => ({ ...e, reglages: { ...e.reglages, theme: t } }))}>{nom}</button>)}</div>
}

export function Moi() {
  const { etat, sombre, changer, poser, dire } = useAppli()
  const [sauver, ouvrir] = useState(false)
  const n = nombreFaits(etat)
  const restaure = (e: Etat) => { poser(e); dire('Ta progression est revenue.') }
  return (
    <>
      <section className="facade"><h1>{n === 0 ? 'Ta première lumière' : `${n} lumière${n > 1 ? 's' : ''}`}</h1><p>{n === 0 ? 'Elle s’allumera à la fin de ta première séance.' : 'Une par journée terminée. Aucune date limite.'}</p>
        {[0, 4, 8].map((e) => <div className="etage" key={e}>{ETAPES.slice(e, e + 4).map((nom, k) => <figure key={nom}><Arche faits={Math.max(0, n - (e + k) * 30)} courante={e + k === 0} sombre={sombre} /><figcaption>{nom}</figcaption></figure>)}</div>)}
      </section>
      {!stockageDurable() && <section className="block"><p className="avis">Ce navigateur refuse de garder des données : ta progression disparaîtra à la fermeture. Quitte la navigation privée, ou fais une sauvegarde.</p></section>}
      <section className="block"><h2>Tes journées</h2>
        {n === 0 && <p className="note">Chaque journée terminée se retrouve ici, pour la relire quand tu veux.</p>}
        {JOURS.filter((j) => etat.jours[j.n]).map((j) => { const f = etat.jours[j.n]!; return (
          <button className="row" key={j.n} onClick={() => aller(`seance/${j.n}`)}><span><b>{j.n}. {j.titre}</b><small>{f.contenu < j.version ? 'Corrigée depuis ta lecture' : `${date.format(new Date(`${f.fait}T12:00:00`))}${f.courte ? ', version courte' : ''}`}</small></span><span className="go">{f.courte ? 'Compléter' : 'Relire'}</span></button>
        ) })}
      </section>
      {SOURATES.some((s) => etat.revisions[s.n]) && <section className="block"><h2>Ce que tu retiens</h2>
        {SOURATES.filter((s) => etat.revisions[s.n]).map((s) => <button className="row" key={s.n} onClick={() => aller(`coran/${s.n}/memoriser`)}><span><b>{s.nom}</b><small>{s.versets} versets</small></span><span className="go">Réviser</span></button>)}
      </section>}
      <section className="block"><h2>Ta progression</h2>
        <p className="note">Tout reste sur ce téléphone. Si tu effaces l'application, elle part avec : garde une copie.</p>
        <button className="row" onClick={() => ouvrir(true)}><span><b>Sauvegarder</b><small>{etat.seancesSauvees ? `Dernière copie : ${etat.seancesSauvees} journée${etat.seancesSauvees > 1 ? 's' : ''}` : 'Aucune copie pour le moment'}</small></span></button>
        <Restaurer actuels={n} surFait={restaure}>Restaurer</Restaurer>
      </section>
      <section className="block"><h2>Apparence</h2><ChoixTheme /></section>
      <section className="block"><h2>Récitateur</h2><div className="seg" role="group" aria-label="Récitateur">{(Object.keys(RECITATEURS) as Recitateur[]).map((r) => <button key={r} aria-pressed={etat.reglages.recitateur === r} onClick={() => changer((e) => ({ ...e, reglages: { ...e.reglages, recitateur: r } }))}>{RECITATEURS[r].nom}</button>)}</div><p className="note">Récitation : EveryAyah.com. Chaque verset écouté est gardé pour l'écoute sans réseau.</p></section>
      <section className="block"><h2>À propos des textes</h2><Limites />
        <p className="note">Coran : traduction de {coran.versions.traduction}. {coran.versions.explication}. Hadiths : HadeethEnc.com.</p></section>
      <div className="end" />
      {sauver && <Sauvegarder fermer={() => ouvrir(false)} />}
    </>
  )
}

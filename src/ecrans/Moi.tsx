import { useState } from 'react'
import { coran } from '../../contenu/index.ts'
import { LECONS } from '../../contenu/lecons.ts'
import { RUBRIQUES } from '../../contenu/rubriques.ts'
import { SOURATES } from '../../contenu/sourates.ts'
import { RECITATEURS, type Recitateur } from '../coeur/audio.ts'
import type { Etat } from '../coeur/etat.ts'
import { nombreFaits } from '../coeur/progression.ts'
import { stockageDurable } from '../coeur/stockage.ts'
import { aller, useAppli } from '../ui/app.tsx'
import { PetiteArche } from '../ui/Arches.tsx'
import { allumees, Lecons } from '../ui/Lecons.tsx'
import { Restaurer, Sauvegarder } from '../ui/Sauvegarde.tsx'

const THEMES = [['auto', 'Automatique'], ['clair', 'Clair'], ['sombre', 'Sombre']] as const
const date = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' })
const LIMITES = [
  'Les leçons sont des commentaires rédigés avec une IA, à partir du verset ou du hadith affiché. Aucun imam ne les a relues.',
  'Les versets, les hadiths et leurs explications sont repris sans modification, avec leur référence et leur version. Seul le dessin de trois signes arabes est adapté à la police de caractères.',
  'Qurb ne donne pas d’avis religieux. Pour une question sur ta pratique, demande à un imam.',
]
export const Limites = () => <ul className="limites">{LIMITES.map((l) => <li key={l}>{l}</li>)}</ul>

export function ChoixTheme() {
  const { etat, changer } = useAppli()
  return <div className="seg" role="group" aria-label="Apparence">{THEMES.map(([t, nom]) => <button key={t} aria-pressed={etat.reglages.theme === t} onClick={() => changer((e) => ({ ...e, reglages: { ...e.reglages, theme: t } }))}>{nom}</button>)}</div>
}

export function Moi() {
  const { etat, changer, poser, dire } = useAppli()
  const [sauver, ouvrir] = useState(false)
  const n = nombreFaits(etat), faites = LECONS.filter((l) => etat.lecons[l.n]).map((l) => l.n)
  /* Le dernier gardé d'abord. Un genre que cette version ne connaît pas n'est pas montré. */
  const favoris = [...(etat.favoris ?? [])].reverse().flatMap((c) => { const l = /^lecon:(\d+)$/.exec(c); return l && LECONS[+l[1]! - 1] ? [+l[1]!] : [] })
  const restaure = (e: Etat) => { poser(e); dire('Ta progression est revenue.') }
  return (
    <>
      <section className="facade"><h1>Tes lumières</h1><p>{n === 0 ? 'Chaque leçon terminée en allume une, dans l’arche de sa rubrique.' : 'Une par leçon terminée.'}</p>
        <ul className="etage">{RUBRIQUES.map((r) => <li key={r.id}><PetiteArche id={r.id} faits={allumees(etat, r)} /><b>{r.nom}</b></li>)}</ul>
      </section>
      {!stockageDurable() && <section className="block"><p className="avis">Ce navigateur refuse de garder des données : ta progression disparaîtra à la fermeture. Quitte la navigation privée, ou fais une sauvegarde.</p></section>}
      <section className="block"><h2>Tes favoris</h2>
        {favoris.length ? <Lecons liste={favoris} /> : <p className="note">Dans une leçon, touche le signet en haut à droite : elle se retrouve ici.</p>}
      </section>
      <section className="block"><h2>Tes leçons terminées</h2>
        {faites.length ? <Lecons liste={faites} gardees sous={(l) => { const f = etat.lecons[l]!; return f.contenu < LECONS[l - 1]!.version ? 'Corrigée ou complétée depuis' : date.format(new Date(`${f.fait}T12:00:00`)) }} /> : <p className="note">Chaque leçon terminée se retrouve ici, pour la relire quand tu veux.</p>}
      </section>
      {SOURATES.some((s) => etat.revisions[s.n]) && <section className="block"><h2>Ce que tu retiens</h2>
        {SOURATES.filter((s) => etat.revisions[s.n]).map((s) => <button className="row" key={s.n} onClick={() => aller(`coran/${s.n}/memoriser`)}><span><b>{s.nom}</b><small>{s.versets} versets</small></span><span className="go">Réviser</span></button>)}
      </section>}
      <section className="block"><h2>Ta progression</h2>
        <p className="note">Tout reste sur ce téléphone. Si tu effaces l'application, elle part avec : garde une copie.</p>
        <button className="row" onClick={() => ouvrir(true)}><span><b>Sauvegarder</b><small>{etat.seancesSauvees ? `Dernière copie : ${etat.seancesSauvees} leçon${etat.seancesSauvees > 1 ? 's' : ''}` : 'Aucune copie pour le moment'}</small></span></button>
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

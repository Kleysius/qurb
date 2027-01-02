import { useRef, useState } from 'react'
import { jourLocal } from '../coeur/dates.ts'
import { ErreurSauvegarde, type Etat } from '../coeur/etat.ts'
import { nombreFaits } from '../coeur/progression.ts'
import { estProtegee, exporter, importer } from '../coeur/sauvegarde.ts'
import { remplacer } from '../coeur/stockage.ts'
import { useAppli } from './app.tsx'
import { Feuille } from './Source.tsx'

const pluriel = (n: number) => `${n} leçon${n > 1 ? 's' : ''} terminée${n > 1 ? 's' : ''}`
const MESSAGES = {
  illisible: "Ce fichier n'est pas une sauvegarde de Qurb, ou il est abîmé. Rien n'a été modifié.",
  motdepasse: "Ce mot de passe n'ouvre pas la sauvegarde.",
  version: "Cette sauvegarde vient d'une version plus récente de Qurb. Mets l'application à jour, puis réessaie.",
}

export function Sauvegarder({ fermer }: { fermer(): void }) {
  const { etat, changer, dire } = useAppli()
  const [mdp, poser] = useState('')
  const [attente, attendre] = useState(false)
  const [rate, rater] = useState(false)
  const envoyer = async () => {
    attendre(true); rater(false)
    try {
      const faits = nombreFaits(etat)
      const f = new File([await exporter({ ...etat, seancesSauvees: faits }, mdp || undefined)], `qurb-${jourLocal()}.json`, { type: 'application/json' })
      let partage = false
      /* Chrome dit pouvoir partager un .json, puis refuse : on télécharge alors. */
      if (navigator.canShare?.({ files: [f] })) try { await navigator.share({ files: [f] }); partage = true } catch (e) {
        if (e instanceof DOMException && e.name === 'AbortError') { attendre(false); return }
      }
      if (!partage) {
        const a = document.createElement('a')
        a.href = URL.createObjectURL(f); a.download = f.name; a.click()
        setTimeout(() => URL.revokeObjectURL(a.href), 60_000)
      }
      await changer((e) => ({ ...e, seancesSauvees: faits }))
      dire('Sauvegarde créée. Range ce fichier hors de ton téléphone.')
      fermer()
    } catch { attendre(false); rater(true)
    }
  }
  return (
    <Feuille titre="Sauvegarder" fermer={fermer}>
      <p>Un fichier avec tes leçons, tes favoris, tes prières cochées et tes révisions. Envoie-le-toi, ou range-le dans Fichiers ou Drive.</p>
      <form onSubmit={(e) => { e.preventDefault(); void envoyer() }}>
        <label>Mot de passe, si tu veux le protéger<input type="password" autoComplete="new-password" value={mdp} onChange={(e) => poser(e.target.value)} /></label>
        <p className="note">Personne ne peut retrouver ce mot de passe à ta place.</p>
        <button className="btn" disabled={attente}>{attente ? 'Un instant' : 'Créer le fichier'}</button>
        <p role="alert" className="erreur">{rate && 'La sauvegarde a échoué. Réessaie.'}</p>
      </form>
    </Feuille>
  )
}

export function Restaurer({ actuels, surFait, children }: { actuels: number | null; surFait(e: Etat): void; children: string }) {
  const champ = useRef<HTMLInputElement>(null)
  const [texte, poser] = useState<string | null>(null)
  const [protegee, proteger] = useState(false)
  const [mdp, ecrire] = useState('')
  const [lu, lire] = useState<Etat | null>(null)
  const [erreur, signaler] = useState('')
  const expliquer = (e: unknown) => signaler(e instanceof ErreurSauvegarde ? MESSAGES[e.code] : MESSAGES.illisible)
  const fermer = () => { poser(null); lire(null); ecrire(''); signaler(''); proteger(false); if (champ.current) champ.current.value = '' }
  const choisir = async (f?: File) => {
    if (!f) return
    const t = await f.text()
    signaler(''); poser(t)
    try { if (estProtegee(t)) proteger(true); else lire(await importer(t)) } catch (e) { expliquer(e) }
  }
  const ouvrir = async () => { signaler(''); try { lire(await importer(texte!, mdp)) } catch (e) { expliquer(e) } }
  const confirmer = async () => { try { const e = await remplacer(lu!); fermer(); surFait(e) } catch { signaler('Écriture refusée par le téléphone. Rien n’a été modifié.') } }
  return (
    <>
      <button className="row" onClick={() => champ.current?.click()}><span><b>{children}</b><small>Depuis un fichier créé par Qurb</small></span></button>
      <input ref={champ} type="file" hidden accept=".json,application/json" aria-label="Fichier de sauvegarde" onChange={(e) => void choisir(e.target.files?.[0])} />
      {texte !== null && (
        <Feuille titre="Restaurer" fermer={fermer}>
          {lu ? <>
            <p>Cette sauvegarde contient {pluriel(nombreFaits(lu))}.{actuels === null ? '' : ` Elle remplacera ta progression actuelle : ${pluriel(actuels)}.`}</p>
            {actuels !== null && <p className="note">Ce remplacement ne peut pas être annulé.</p>}
            <button className="btn" onClick={() => void confirmer()}>{actuels === null ? 'Restaurer' : 'Remplacer ma progression'}</button>
          </> : protegee ? (
            <form onSubmit={(e) => { e.preventDefault(); void ouvrir() }}>
              <label>Mot de passe de la sauvegarde<input type="password" autoComplete="off" data-focus value={mdp} onChange={(e) => ecrire(e.target.value)} /></label>
              <button className="btn" disabled={!mdp}>Ouvrir</button>
            </form>
          ) : null}
          <p role="alert" className="erreur">{erreur}</p>
        </Feuille>
      )}
    </>
  )
}

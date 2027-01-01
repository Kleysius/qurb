import { ABLUTIONS } from '../../contenu/ablutions.ts'
import { POSITIONS } from '../../contenu/priere.ts'
import { Gestes, useParcours } from '../ui/Gestes.tsx'

const PAGES = [['priere/ablutions', 'Les ablutions'], ['priere', "Une rak'a"]] as const
/** Deux pages sœurs, l'une avant l'autre : se laver, puis prier. */
export function Priere({ laver }: { laver: boolean }) {
  const etapes = laver ? ABLUTIONS : POSITIONS
  return (
    <div className="priere">
      <Gestes etapes={etapes} parcours={useParcours(etapes.length)} guide
        titre={<nav className="choix" aria-label="Gestes à voir">{PAGES.map(([c, nom], i) => <a key={c} href={`#/${c}`} aria-current={laver === (i === 0) ? 'page' : undefined}>{nom}</a>)}</nav>} />
    </div>
  )
}

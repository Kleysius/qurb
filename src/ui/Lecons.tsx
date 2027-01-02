import type { ReactNode } from 'react'
import { LECONS } from '../../contenu/lecons.ts'
import type { Rubrique } from '../../contenu/rubriques.ts'
import type { Etat } from '../coeur/etat.ts'
import { entiere } from '../coeur/progression.ts'
import { aller, useAppli } from './app.tsx'
import { Etoile } from './ornements.tsx'

export const Ligne = ({ titre, sous, action, vers, children }: { titre: string; sous: string; action: string; vers: string; children?: ReactNode }) => (
  <button className="row" onClick={() => aller(vers)}><span><b>{titre}</b>{sous && <small>{sous}</small>}</span>{children}<span className="go">{action}</span></button>
)

/** Ce que fait un appui sur une leçon, selon où il en est. */
const gesteSur = (e: Etat, n: number) => (e.enCours[n] ? 'Reprendre' : entiere(e, n) ? 'Relire' : e.lecons[n] ? 'Compléter' : 'Ouvrir')

/** Des leçons à ouvrir. Une étoile brille sur celles qui sont terminées ; les autres n'ont rien. `sous` remplace le résumé. */
export function Lecons({ liste, sous, gardees }: { liste: number[]; sous?(n: number): string; gardees?: boolean }) {
  const { etat } = useAppli()
  return <>{liste.map((n) => { const l = LECONS[n - 1]!; return (
    <Ligne key={n} titre={l.titre} sous={sous?.(n) ?? l.resume} action={gesteSur(etat, n)} vers={`seance/${n}`}>{!gardees && etat.lecons[n] && <span className="allumee"><Etoile /><span className="lu">Terminée. </span></span>}</Ligne>
  ) })}</>
}

export const allumees = (e: Etat, r: Rubrique) => r.lecons.filter((n) => e.lecons[n]).length

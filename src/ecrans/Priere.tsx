import { POSITIONS } from '../../contenu/priere.ts'
import { Gestes, useParcours } from '../ui/Gestes.tsx'

const TOUTES = POSITIONS.map((_, i) => i)
export const Priere = () => <div className="priere"><Gestes positions={TOUTES} titre="Une rak'a, pas à pas" parcours={useParcours(TOUTES.length)} guide /></div>

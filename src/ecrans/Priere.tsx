import { POSITIONS } from '../../contenu/priere.ts'
import { Gestes } from '../ui/Gestes.tsx'

const TOUTES = POSITIONS.map((_, i) => i)
export const Priere = () => <div className="priere"><Gestes positions={TOUTES} titre="Une rak'a, pas à pas" /></div>

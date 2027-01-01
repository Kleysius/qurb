import type { Figure } from '../../contenu/types.ts'
import { FIGURE } from './glsl.ts'
import { amorti, calme, double, pointeur, suivre, tourner, vue, type Vue } from './moteur.ts'

export interface SceneFigure extends Vue { pose(f: Figure): void; regler(o: { nuit: boolean }): void }

/* Quatorze points d'articulation puis les largeurs de la tunique. Côté droit = +z, elle regarde vers +x. */
type P3 = [number, number, number]
const sy = (x: number, y: number, z: number): P3[] => [[x, y, -z], [x, y, z]]
const pose = (t: P3, c: P3, b: P3, g: P3[], ch: P3[], e: P3[], co: P3[], m: P3[], po: P3, l: number[]) => [t, c, b, ...g, ...ch, ...e, ...co, ...m, po].flat().concat(l)
const D_: [P3, P3, P3, P3[], P3[], P3[]] = [[0.02, 1.6, 0], [0, 1.45, 0], [0, 0.92, 0], sy(0.02, 0.49, 0.09), sy(0, 0.08, 0.09), sy(0, 1.37, 0.175)]
export const POSES: Record<Figure, number[]> = {
  takbir:pose(...D_,sy(.07,1.13,.33),sy(.17,1.36,.27),[.13,-.03,0],[.16,.165,.205,1]),
  debout:pose(...D_,sy(.045,1.09,.255),[[.15,1.135,-.075],[.168,1.10,.075]],[.13,-.03,0],[.16,.165,.205,1]),
  ruku:pose([.69,1.0,0],[.52,.985,0],[-.13,.855,0],sy(-.05,.48,.10),sy(0,.08,.10),sy(.40,.965,.165),sy(.20,.71,.205),sy(-.005,.54,.12),[.13,-.03,0],[.155,.15,.17,.7]),
  droit:pose(...D_,sy(-.02,1.08,.245),sy(.05,.83,.225),[.13,-.03,0],[.16,.165,.205,1]),
  sujud:pose([.545,.125,0],[.43,.225,0],[-.10,.50,0],sy(.04,.09,.12),sy(-.37,.075,.10),sy(.335,.295,.155),sy(.29,.13,.34),sy(.49,.045,.235),[-.09,-.03,0],[.165,.115,.075,0]),
  assis:pose([.02,.965,0],[-.02,.81,0],[-.12,.25,0],sy(.29,.10,.13),sy(-.16,.07,.10),sy(-.05,.735,.165),sy(.05,.475,.225),sy(.25,.27,.13),[-.10,-.02,0],[.17,.12,.085,0])
}

export function figure(canvas: HTMLCanvasElement): SceneFigure | null {
  let de = POSES.takbir.slice(), vers = de, t0 = -1e4, nu = 0, nuit = 0, angle = 0.42, vise = 0.42
  const a = de.slice()
  const v = vue(canvas, FIGURE, Math.min(devicePixelRatio || 1, 1.7) * 0.86, (gl, u, t) => {
    suivre()
    nu = amorti(nu, nuit, 0.1); angle = amorti(angle, vise, 0.12)
    const k = calme() ? 1 : double((t - t0) / 1150)
    for (let i = 0; i < a.length; i++) a[i] = de[i]! + (vers[i]! - de[i]!) * k
    gl.uniform3fv(u('P'), a.slice(0, 42)); gl.uniform4fv(u('G'), a.slice(42))
    gl.uniform1f(u('A'), angle); gl.uniform1f(u('N'), nu); gl.uniform2f(u('W'), pointeur[0] * 0.3, pointeur[1])
  })
  if (!v) return null
  tourner(canvas, (dx) => { vise -= dx * 0.011 })
  return Object.assign(v, {
    pose(f: Figure) { de = a.slice(); vers = POSES[f]; t0 = performance.now() },
    regler(o: { nuit: boolean }) { nuit = o.nuit ? 1 : 0 },
  })
}

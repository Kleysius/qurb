import type { FigureAblution, FigurePriere } from '../../contenu/types.ts'
import { ABLUTIONS, FIGURE } from './glsl.ts'
import { amorti, calme, double, pointeur, suivre, tourner, vue, type Regler, type Vue } from './moteur.ts'

export interface SceneFigure<F> extends Vue { pose(f: F): void; regler(o: { nuit: boolean }): void }

/* Quatorze points d'articulation puis les largeurs de la tunique. Côté droit = +z, elle regarde vers +x. */
type P3 = [number, number, number]
type P4 = [number, number, number, number]
const sy = (x: number, y: number, z: number): P3[] => [[x, y, -z], [x, y, z]]
const pose = (t: P3, c: P3, b: P3, g: P3[], ch: P3[], e: P3[], co: P3[], m: P3[], po: P3, l: number[]) => [t, c, b, ...g, ...ch, ...e, ...co, ...m, po].flat().concat(l)
const D_: [P3, P3, P3, P3[], P3[], P3[]] = [[0.02, 1.6, 0], [0, 1.45, 0], [0, 0.92, 0], sy(0.02, 0.49, 0.09), sy(0, 0.08, 0.09), sy(0, 1.37, 0.175)]
export const POSES: Record<FigurePriere, number[]> = {
  takbir:pose(...D_,sy(.07,1.13,.33),sy(.17,1.36,.27),[.13,-.03,0],[.16,.165,.205,1]),
  debout:pose(...D_,sy(.045,1.09,.255),[[.15,1.135,-.075],[.168,1.10,.075]],[.13,-.03,0],[.16,.165,.205,1]),
  ruku:pose([.69,1.0,0],[.52,.985,0],[-.13,.855,0],sy(-.05,.48,.10),sy(0,.08,.10),sy(.40,.965,.165),sy(.20,.71,.205),sy(-.005,.54,.12),[.13,-.03,0],[.155,.15,.17,.7]),
  droit:pose(...D_,sy(-.02,1.08,.245),sy(.05,.83,.225),[.13,-.03,0],[.16,.165,.205,1]),
  sujud:pose([.545,.125,0],[.43,.225,0],[-.10,.50,0],sy(.04,.09,.12),sy(-.37,.075,.10),sy(.335,.295,.155),sy(.29,.13,.34),sy(.49,.045,.235),[-.09,-.03,0],[.165,.115,.075,0]),
  assis:pose([.02,.965,0],[-.02,.81,0],[-.12,.25,0],sy(.29,.10,.13),sy(-.16,.07,.10),sy(-.05,.735,.165),sy(.05,.475,.225),sy(.25,.27,.13),[-.10,-.02,0],[.17,.12,.085,0])
}

/* Ablutions : assise près d'un bassin. À la pose s'ajoutent ce que la caméra regarde et de quel côté, la zone lavée et l'eau qui tombe. */
type Lavage = { vise: P4; cote: number; zone: [P4, P4]; deux?: true; goutte: P3; bas: number; force: number }
const lavage = (p: number[], o: Lavage) => p.concat(o.vise, ...o.zone, o.goutte, o.deux ? 1 : 0, o.bas, o.force, o.cote)
const A_ = (t: P3, c: P3, e: P3[], co: P3[], m: P3[], b: P3 = [-.19, .52, 0]) => pose(t, c, b, sy(.25, .50, .125), sy(.27, .075, .125), e, co, m, [.13, -.03, 0], [.155, .13, .125, 0])
const AU_BASSIN: [P3, P3, P3[]] = [[.03, 1.185, 0], [-.035, 1.035, 0], sy(-.02, .95, .17)]
const EAU = .59
export const LAVAGES: Record<FigureAblution, number[]> = {
  repos:lavage(A_([-.05,1.215,0],[-.09,1.055,0],sy(-.08,.97,.17),sy(.02,.73,.235),sy(.23,.60,.13)),{vise:[.17,.70,0,4.3],cote:0,zone:[[.17,.7,0,-.1],[.17,.7,0,-.1]],goutte:[.5,.6,0],bas:EAU,force:0}),
  mains:lavage(A_(...AU_BASSIN,sy(.17,.79,.215),sy(.42,.765,.055)),{vise:[.27,.84,0,5.6],cote:.1,zone:[[.44,.765,.05,.065],[.56,.755,.05,.06]],deux:true,goutte:[.53,.73,0],bas:EAU,force:1}),
  bouche:lavage(A_(...AU_BASSIN,[[.06,.72,-.235],[.255,.84,.25]],[[.24,.60,-.13],[.215,1.00,.11]]),{vise:[.13,1.0,0,7.2],cote:.42,zone:[[.125,1.135,0,.060],[.125,1.19,0,.048]],goutte:[.18,1.06,.02],bas:.84,force:.7}),
  visage:lavage(A_(...AU_BASSIN,sy(.25,.86,.20),sy(.165,1.06,.115)),{vise:[.12,1.0,0,7.2],cote:.52,zone:[[.105,1.13,0,.092],[.095,1.215,0,.092]],goutte:[.13,1.06,0],bas:.84,force:1}),
  bras:lavage(A_(...AU_BASSIN,[[.13,.78,-.20],[.22,.80,.225]],[[.325,.855,.10],[.47,.80,.10]]),{vise:[.25,.87,0,5.6],cote:.08,zone:[[.205,.80,.235,.068],[.60,.80,.055,.066]],goutte:[.44,.765,.11],bas:EAU,force:1}),
  tete:lavage(A_(...AU_BASSIN,sy(.10,1.13,.30),sy(.06,1.265,.135)),{vise:[.10,1.02,0,6.8],cote:.46,zone:[[.06,1.265,0,.095],[-.05,1.235,0,.095]],goutte:[-.02,1.1,0],bas:.9,force:0}),
  pieds:lavage(A_([.345,.865,0],[.235,.76,0],sy(.195,.695,.165),[[.24,.47,-.20],[.335,.44,.245]],[[.345,.21,.085],[.36,.20,.165]],[-.17,.52,0]),{vise:[.20,.48,0,4.9],cote:0,zone:[[.27,.10,.125,.062],[.43,.045,.125,.062]],deux:true,goutte:[.35,.15,.125],bas:0,force:1}),
}

/** Une figure qui passe d'une pose à l'autre. `reste` règle ce qui suit les articulations et la tunique, et rend le côté d'où la caméra regarde. */
function acteur<F extends string>(canvas: HTMLCanvasElement, source: string, poses: Record<F, number[]>, depart: F, finesse: number, reste?: (gl: WebGL2RenderingContext, u: Parameters<Regler>[1], r: number[]) => number): SceneFigure<F> | null {
  let de = poses[depart].slice(), vers = de, t0 = -1e4, nu = 0, nuit = 0, angle = 0.42, vise = 0.42
  const a = de.slice()
  const v = vue(canvas, source, Math.min(devicePixelRatio || 1, 1.7) * finesse, (gl, u, t) => {
    suivre()
    nu = amorti(nu, nuit, 0.1); angle = amorti(angle, vise, 0.12)
    const k = calme() ? 1 : double((t - t0) / 1150)
    for (let i = 0; i < a.length; i++) a[i] = de[i]! + (vers[i]! - de[i]!) * k
    gl.uniform3fv(u('P'), a.slice(0, 42)); gl.uniform4fv(u('G'), a.slice(42, 46))
    gl.uniform1f(u('A'), angle + (reste?.(gl, u, a.slice(46)) ?? 0)); gl.uniform1f(u('N'), nu); gl.uniform2f(u('W'), pointeur[0] * 0.3, pointeur[1])
  })
  if (!v) return null
  tourner(canvas, (dx) => { vise -= dx * 0.011 })
  return Object.assign(v, {
    pose(f: F) { de = a.slice(); vers = poses[f]; t0 = performance.now() },
    regler(o: { nuit: boolean }) { nuit = o.nuit ? 1 : 0 },
  })
}

export const figure = (canvas: HTMLCanvasElement) => acteur(canvas, FIGURE, POSES, 'takbir', 0.86)
export const ablutions = (canvas: HTMLCanvasElement) => acteur(canvas, ABLUTIONS, LAVAGES, 'repos', 0.8, (gl, u, r) => {
  gl.uniform4fv(u('C'), r.slice(0, 4)); gl.uniform4fv(u('Z'), r.slice(4, 12)); gl.uniform3fv(u('E'), r.slice(12, 15))
  gl.uniform1f(u('V'), r[15]!); gl.uniform2f(u('B'), r[16]!, r[17]!)
  return r[18]!
})

import type { Rubrique } from '../../contenu/rubriques.ts'
import { amorti, calme, pointeur, suivre, vue, type Regler, type Vue } from './moteur.ts'
import { PAYSAGE } from './paysageGlsl.ts'

/** Un paysage : 4 réglages du terrain, 4 de l'astre, 2 de décalage, puis 4 couleurs. Tout se mélange d'un paysage à l'autre. */
type Reglages = number[]
const regler = (terrain: number[], astre: number[], decalage: number[], ...couleurs: string[]): Reglages =>
  [...terrain, ...astre, ...decalage, ...couleurs.flatMap((c) => [1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255) ** 2.2))]

export const PAYSAGES: Record<Rubrique['id'], Reglages> = {
  /* L'aube sur les dunes. */
  bases: regler([2.2, 15, -9, 0.1], [0.34, 0.16, 1, 1], [63, 31], '#3b7a80', '#f3cf9c', '#ffcb8e', '#cfb083'),
  /* La nuit, au pied d'une montagne. */
  priere: regler([0.9, 19, -9, 1], [0.2, 0.44, 1, 0.42], [41, 7], '#081c26', '#39605f', '#c4d4cc', '#8d8f84'),
  /* Le soir, des dunes hautes. */
  coeur: regler([3, 0, -9, 0.3], [-0.42, 0.13, 1, 1], [77, 52], '#3d4a66', '#eeae86', '#ffb185', '#c79c80'),
  /* Le matin, sur la mer. */
  coran: regler([1, 6, 0.78, 0], [-0.12, 0.2, 1, 0.95], [19, 90], '#2f8f8b', '#f6e3b4', '#ffdc98', '#d2b582'),
}

export interface ScenePaysage extends Vue {
  regler(o: { paysage?: Rubrique['id']; nuit?: boolean }): void
  /** Une image fixe d'un autre paysage, tirée du même rendu. Faux tant que la scène n'est pas prête. */
  photo(cible: HTMLCanvasElement, paysage: Rubrique['id']): boolean
}

export function paysage(canvas: HTMLCanvasElement): ScenePaysage | null {
  let but: Reglages | null = null, ici: Reglages = [], nuit = 0, avant = 0
  const poser = (gl: WebGL2RenderingContext, u: Parameters<Regler>[1], r: Reglages, w: [number, number]) => {
    gl.uniform4fv(u('H'), r.slice(0, 4)); gl.uniform4fv(u('S'), r.slice(4, 8)); gl.uniform2fv(u('D'), r.slice(8, 10)); gl.uniform3fv(u('C'), r.slice(10))
    gl.uniform1f(u('N'), nuit); gl.uniform2f(u('W'), ...w)
  }
  const v = vue(canvas, PAYSAGE, Math.min(devicePixelRatio || 1, 1.5) * 0.9, (gl, u, t) => {
    suivre()
    /* Le passage d'un paysage à l'autre dure autant sur un appareil lent. */
    const dt = Math.min(0.2, (t - avant) / 1000), b = but ?? PAYSAGES.bases
    avant = t
    ici = ici.length ? ici.map((n, i) => amorti(n, b[i]!, calme() ? 1 : 1 - Math.exp(-dt * 3.2))) : b
    poser(gl, u, ici, pointeur)
  })
  return v && Object.assign(v, {
    regler(o: { paysage?: Rubrique['id']; nuit?: boolean }) {
      if (o.paysage) but = PAYSAGES[o.paysage]
      if (o.nuit !== undefined) nuit = o.nuit ? 1 : 0
    },
    photo: (cible: HTMLCanvasElement, p: Rubrique['id']) => v.copier(cible, (gl, u) => poser(gl, u, PAYSAGES[p], [0, 0])),
  })
}

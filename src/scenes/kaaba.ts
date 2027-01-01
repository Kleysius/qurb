import { KAABA } from './kaabaGlsl.ts'
import { amorti, calme, double, pointeur, suivre, tourner, vue, type Vue } from './moteur.ts'

export interface SceneKaaba extends Vue {
  regler(o: { nuit: boolean }): void
  /** Va se placer devant l'angle de la Pierre noire, ou revient. */
  pierre(oui: boolean): void
}

export function kaaba(canvas: HTMLCanvasElement): SceneKaaba | null {
  let angle = -0.95, vise = -0.62, nuit = 0, nu = 0, proche = 0, t0 = -1e4, touche = -1e4, avant = performance.now()
  const v = vue(canvas, KAABA, Math.min(devicePixelRatio || 1, 1.6) * 0.72, (gl, u, t) => {
    suivre()
    const dt = Math.min(0.1, (t - avant) / 1000)
    avant = t
    /* La caméra avance lentement dans le sens du tawaf, la Kaaba à sa gauche. */
    if (!calme() && !proche && t - touche > 2500) vise += dt * 0.045
    angle = amorti(angle, vise, 0.07); nu = amorti(nu, nuit, 0.1)
    const e = calme() ? 1 : double((t - t0) / 2600), k = proche ? e : 1 - e
    const as = canvas.width / canvas.height, d = 33 * Math.max(1, 0.80 / as), a = angle + pointeur[0] * 0.05
    const loin = [Math.sin(a) * d, 5.4 + pointeur[1] * 1.2, Math.cos(a) * d], but = [0, 5.4, 0]
    const b = -0.7 + Math.max(-0.7, Math.min(0.7, angle + 0.7)) * 0.5
    const pres = [-5.85 + Math.sin(b) * 2.9, 1.75 + pointeur[1] * 0.1, 5.05 + Math.cos(b) * 2.9], point = [-5.85, 1.56, 5.05]
    gl.uniform3fv(u('CO'), loin.map((n, i) => n + (pres[i]! - n) * k))
    gl.uniform3fv(u('CT'), but.map((n, i) => n + (point[i]! - n) * k))
    gl.uniform1f(u('FO'), 2.5 - 0.35 * k); gl.uniform1f(u('N'), nu)
  })
  if (!v) return null
  tourner(canvas, (dx) => { vise -= dx * 0.008; touche = performance.now() })
  return Object.assign(v, {
    regler(o: { nuit: boolean }) { nuit = o.nuit ? 1 : 0 },
    pierre(oui: boolean) { proche = oui ? 1 : 0; t0 = performance.now(); if (oui) vise = angle = ((angle + Math.PI) % (2 * Math.PI)) - Math.PI },
  })
}

import { MEDINE } from './medineGlsl.ts'
import { amorti, calme, double, pointeur, suivre, tourner, vue, type Lieu } from './moteur.ts'

/** On reste du côté sud, et le minaret ne passe jamais devant le dôme : au-delà, le mouvement résiste puis revient. */
const OUEST = -0.55, EST = 0.38, JEU = 0.06

export function medine(canvas: HTMLCanvasElement): Lieu | null {
  let angle = -0.34, vise = 0, sens = 1, nuit = 0, nu = 0, proche = 0, k = 0, depart = 0, t0 = -1e4, touche = -1e4, avant = performance.now()
  const v = vue(canvas, MEDINE, Math.min(devicePixelRatio || 1, 1.6) * 0.95, (gl, u, t) => {
    suivre()
    const dt = Math.min(0.1, (t - avant) / 1000)
    avant = t
    if (!calme() && t - touche > 2500) { vise += sens * dt * 0.02; if (vise > 0.28) sens = -1; if (vise < -0.28) sens = 1 }
    if (vise < OUEST) vise = amorti(vise, OUEST, 0.15)
    if (vise > EST) vise = amorti(vise, EST, 0.15)
    /* Animations réduites : peu d'images, donc tout de suite à sa place. */
    angle = amorti(angle, vise, calme() ? 1 : 0.06); nu = amorti(nu, nuit, calme() ? 1 : 0.1)
    k = amorti(depart, proche, calme() ? 1 : double((t - t0) / 2800))
    /* Écran étroit : on recule pour garder le dôme et le minaret ensemble. */
    const as = canvas.width / canvas.height, large = Math.max(1, 0.46 / as)
    const a = angle + pointeur[0] * 0.03, d = 128 * large, b = 0.1 + angle * 0.5 + pointeur[0] * 0.03, c = 80 * large
    const loin = [5 + Math.sin(a) * d, 30 + pointeur[1] * 3, -10 + Math.cos(a) * d], but = [5.5, 19, -10]
    const pres = [6 + Math.sin(b) * c, 20 + pointeur[1] * 2, -12 + Math.cos(b) * c], point = [6, 27, -12]
    gl.uniform3fv(u('CO'), loin.map((n, i) => n + (pres[i]! - n) * k))
    gl.uniform3fv(u('CT'), but.map((n, i) => n + (point[i]! - n) * k))
    gl.uniform1f(u('FO'), 2.5); gl.uniform1f(u('N'), nu)
  })
  if (!v) return null
  tourner(canvas, (dx) => { vise = Math.max(OUEST - JEU, Math.min(EST + JEU, vise - dx * 0.004)); touche = performance.now() })
  return Object.assign(v, {
    regler(o: { nuit: boolean }) { nuit = o.nuit ? 1 : 0 },
    /** S'approche du Dôme vert et de son minaret, ou revient au-dessus de la place. */
    approcher(oui: boolean) { proche = oui ? 1 : 0; depart = k; t0 = performance.now() },
  })
}

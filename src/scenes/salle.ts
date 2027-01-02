import { SALLE } from './glsl.ts'
import { amorti, calme, double, pointeur, sortie, suivre, vue, type Vue } from './moteur.ts'

export interface Salle extends Vue {
  /** `prochain` : l'étoile qui palpite, ou -1. */
  regler(o: { faits?: number; prochain?: number; nuit?: boolean }): void
  /** Les lumières acquises s'allument une à une. */
  entree(): void
  /** L'étoile `i` s'ouvre en gros plan, puis la caméra recule jusqu'à la salle. `breve` : la même scène, en moins de deux secondes. */
  fin(i: number, breve?: boolean): void
}

export function salle(canvas: HTMLCanvasElement): Salle | null {
  const S = { faits: 0, prochain: -1, nuit: 0, nu: 0, mode: 'repos' as 'repos' | 'entree' | 'fin', t: 0, allure: 1, cible: 0, vue: false }
  const L = new Float32Array(31)
  /* Passé la clef, les étoiles du cadre, de bas en haut et des bords vers le milieu : même ordre que `cadre` dans glsl.ts. */
  const CADRE: [number, number][] = []
  for (const [j, large] of [[14, 5], [15, 4], [16, 3], [17, 0], [18, 0]] as const) for (let i = 5; i >= large; i--) for (const s of i ? [-1, 1] : [1]) CADRE.push([(s * i) / 1.62, (j + 0.4) / 1.62])
  const centre = (i: number): [number, number] => (i > 30 ? CADRE[Math.min(i - 31, CADRE.length - 1)]! : i === 30 ? [0, 8.47] : [(i % 5) - 2, Math.floor(i / 5) + 1.93])
  const v = vue(canvas, SALLE, Math.min(devicePixelRatio || 1, 1.5) * 0.78, (gl, u, t) => {
    suivre()
    /* La mise en scène attend que la salle soit vraiment à l'écran. */
    if (!S.vue) { S.vue = true; if (!calme()) S.t = t }
    const e = ((t - S.t) / 1000) * S.allure
    S.nu = amorti(S.nu, S.nuit, 0.1)
    for (let i = 0; i < 31; i++) {
      let b = i < S.faits ? 1 : 0
      if (S.mode === 'entree' && b) b = sortie((e - 0.25 - i * 0.055) / 1.1)
      if (S.mode === 'fin' && i === S.cible) b = sortie((e - 0.55) / 1.5) * (1 + 0.9 * Math.exp(-(((e - 1.15) * 1.9) ** 2)))
      L[i] = b
    }
    /* Une fois le cadre complet, toute nouvelle leçon fait briller sa dernière étoile. */
    let D = Math.min(S.faits - 31, CADRE.length)
    if (S.mode === 'entree' && D > 0) D *= sortie((e - 1.9) / 1.6)
    if (S.mode === 'fin' && S.cible > 30) D = Math.min(S.cible - 31, CADRE.length - 1) + sortie((e - 0.55) / 1.5)
    gl.uniform1fv(u('L'), L); gl.uniform1f(u('D'), Math.max(0, D)); gl.uniform1f(u('J'), S.prochain); gl.uniform1f(u('N'), S.nu); gl.uniform2f(u('W'), ...pointeur)
    /* Cadrage : l'arche entière, puis le sol, quelle que soit la hauteur de l'écran. */
    const as = canvas.width / canvas.height, ht = Math.max(1 / as, 2.17), zo = ht * as
    let o = [pointeur[0] * 0.5, 4.5 + pointeur[1] * 0.25, 10.3 * zo], c = [pointeur[0] * 0.1, 3.95 - (ht - 1.55) * 1.9, 0], ex = 1.05
    if (S.mode === 'entree') { const k = sortie(e / 2.4); o[2]! += 2.2 * (1 - k); o[1]! -= 0.6 * (1 - k); ex *= 0.35 + 0.65 * k }
    if (S.mode === 'fin') {
      const k = calme() ? 1 : double((e - 1.1) / 3.1), [x, y] = centre(S.cible)
      o[2] = 11.6 * zo; c[1]! -= 0.75
      const o0 = [x + 0.25, y - 0.1, 2.5], c0 = [x, y, 0]
      o = o.map((n, i) => o0[i]! + (n - o0[i]!) * k); c = c.map((n, i) => c0[i]! + (n - c0[i]!) * k)
      ex *= 1 + 0.7 * Math.exp(-(((e - 1.3) * 1.6) ** 2))
    }
    gl.uniform3fv(u('CO'), o); gl.uniform3fv(u('CT'), c); gl.uniform1f(u('EX'), ex); gl.uniform1f(u('FO'), 2.15)
  })
  return v && Object.assign(v, {
    regler(o: { faits?: number; prochain?: number; nuit?: boolean }) {
      if (o.faits !== undefined) S.faits = o.faits
      if (o.prochain !== undefined) S.prochain = o.prochain
      if (o.nuit !== undefined) S.nuit = o.nuit ? 1 : 0
    },
    entree() { S.allure = 1; S.mode = calme() ? 'repos' : 'entree'; S.t = performance.now() },
    fin(i: number, breve = false) { S.mode = 'fin'; S.cible = i; S.allure = breve ? 2.6 : 1; S.t = performance.now() - (calme() ? 9e3 : 0) },
  })
}

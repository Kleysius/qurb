/** Mêmes règles pour toutes les scènes : une seule tourne, aucune hors écran, finesse adaptée à l'appareil. */
export interface Vue {
  jouer(): void
  arreter(): void
  /** Dessine une seule image. */
  une(): void
  /** Dessine une image réglée autrement dans un autre canvas, sans ouvrir un second contexte. Faux si la scène n'est pas prête. */
  copier(cible: HTMLCanvasElement, regler: Regler): boolean
  detruire(): void
  readonly finesse: number
}
/** Un lieu que l'on visite : on tourne autour, et on s'approche de ce qu'il a de plus précieux. */
export interface Lieu extends Vue {
  regler(o: { nuit: boolean }): void
  approcher(oui: boolean): void
}
type U = (nom: string) => WebGLUniformLocation | null
export type Regler = (gl: WebGL2RenderingContext, u: U, maintenant: number) => void

const VS = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`

export const calme = () => matchMedia('(prefers-reduced-motion:reduce)').matches
export const amorti = (a: number, b: number, k: number) => a + (b - a) * k
export const sortie = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : 1 - (1 - t) ** 4)
export const double = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

/** Inclinaison légère suivie au doigt ou à la souris. */
export const pointeur = [0, 0] as [number, number]
const visee = [0, 0]
let geste = -1e4
addEventListener('pointermove', (e) => { geste = performance.now(); visee[0] = (e.clientX / innerWidth) * 2 - 1; visee[1] = 1 - (e.clientY / innerHeight) * 2 }, { passive: true })
export const suivre = () => { pointeur[0] = amorti(pointeur[0], visee[0]!, 0.05); pointeur[1] = amorti(pointeur[1], visee[1]!, 0.05) }

let active: Vue | null = null

/** Rend la scène tout de suite. Sa préparation peut prendre des secondes sur un petit appareil : elle se fait à côté,
    puis le canvas émet « pret », ou « echec » si l'appareil renonce. */
export function vue(canvas: HTMLCanvasElement, source: string, finesse: number, regler: Regler): Vue | null {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' })
  if (!gl) return null
  let prog: WebGLProgram | null = null
  let places: Record<string, WebGLUniformLocation | null> = {}
  const parallele = gl.getExtension('KHR_parallel_shader_compile')
  let attente: { p: WebGLProgram; v: WebGLShader; f: WebGLShader } | null = null
  const annoncer = (nom: 'pret' | 'echec') => canvas.dispatchEvent(new Event(nom))
  const preparer = () => {
    const compiler = (type: number, s: string) => { const o = gl.createShader(type)!; gl.shaderSource(o, s); gl.compileShader(o); return o }
    const p = gl.createProgram()!, v = compiler(gl.VERTEX_SHADER, VS), f = compiler(gl.FRAGMENT_SHADER, source)
    gl.attachShader(p, v); gl.attachShader(p, f); gl.linkProgram(p)
    attente = { p, v, f }; prog = null
  }
  /** Vrai quand on peut dessiner. Ne demande jamais un résultat qui n'est pas prêt : cela figerait la page. */
  const prete = () => {
    if (prog) return true
    if (!attente || (parallele && !gl.getProgramParameter(attente.p, parallele.COMPLETION_STATUS_KHR))) return false
    const { p, v, f } = attente
    attente = null
    const bon = gl.getProgramParameter(p, gl.LINK_STATUS)
    if (!bon && !gl.isContextLost()) console.error(gl.getShaderInfoLog(f) || gl.getProgramInfoLog(p))
    gl.deleteShader(v); gl.deleteShader(f)
    if (!bon) { annoncer('echec'); return false }
    prog = p; places = {}; gl.useProgram(p)
    return true
  }
  preparer()
  const u: U = (n) => (n in places ? places[n]! : (places[n] = gl.getUniformLocation(prog!, n)))

  let id = 0, dernier = 0, lent = 33, n = 0, perdu = false, montree = false
  const t0 = performance.now()
  const image = (w: number, h: number, t: number, f: Regler) => {
    gl.viewport(0, 0, w, h)
    gl.uniform2f(u('R'), w, h)
    gl.uniform1f(u('T'), ((t - t0) / 1000) % 3600)
    f(gl, u, t)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  const dessiner = (t: number) => {
    if (perdu || !prete()) return
    const w = Math.max(2, Math.round(canvas.clientWidth * finesse)), h = Math.max(2, Math.round(canvas.clientHeight * finesse))
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
    image(w, h, t, regler)
    if (!montree) { montree = true; annoncer('pret') }
  }
  const tour = (t: number) => {
    id = requestAnimationFrame(tour)
    /* Animations réduites : l'image est presque fixe, on la redessine rarement, sauf sous le doigt. */
    if (document.hidden || t - dernier < (calme() && t - geste > 1500 ? 400 : 30)) return
    const dt = t - dernier
    dernier = t
    /* Si l'appareil peine, on réduit la finesse plutôt que la fluidité. */
    if (++n > 6 && dt < 1500 && !calme()) { lent = lent * 0.85 + dt * 0.15; if (n % 12 === 0 && lent > 46 && finesse > 0.45) finesse *= lent > 90 ? 0.65 : 0.84 }
    dessiner(t)
  }
  /* Perdue avant d'avoir rien montré : l'appareil ne peut pas la préparer, on garde le dessin fixe. */
  const perte = (e: Event) => { e.preventDefault(); perdu = true; if (!montree) annoncer('echec') }
  const retour = () => { perdu = false; preparer(); dessiner(performance.now()) }
  canvas.addEventListener('webglcontextlost', perte)
  canvas.addEventListener('webglcontextrestored', retour)

  const moi: Vue = {
    jouer() {
      if (id) return
      if (active && active !== moi) active.arreter()
      active = moi
      dernier = performance.now(); n = 0; lent = 33
      id = requestAnimationFrame(tour)
    },
    arreter() { cancelAnimationFrame(id); id = 0; if (active === moi) active = null },
    une() { dessiner(performance.now()) },
    copier(cible, f) {
      if (perdu || !prete()) return false
      const k = Math.min(1, canvas.width / cible.width, canvas.height / cible.height), w = Math.round(cible.width * k), h = Math.round(cible.height * k), t = performance.now()
      image(w, h, t, f)
      cible.getContext('2d')!.drawImage(canvas, 0, canvas.height - h, w, h, 0, 0, cible.width, cible.height)
      /* L'image en cours revient avant que l'écran ne soit rafraîchi. */
      dessiner(t)
      return true
    },
    detruire() {
      moi.arreter()
      canvas.removeEventListener('webglcontextlost', perte)
      canvas.removeEventListener('webglcontextrestored', retour)
      if (!perdu) gl.deleteProgram(prog)
      perdu = true
      /* iOS limite le nombre de contextes ouverts : on rend celui-ci tout de suite. */
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
    get finesse() { return finesse },
  }
  return moi
}

/** Glisser pour tourner, avec un peu d'élan. */
export function tourner(canvas: HTMLCanvasElement, surAngle: (dx: number) => void) {
  let x: number | null = null
  const bas = (e: PointerEvent) => { x = e.clientX; canvas.setPointerCapture(e.pointerId) }
  const bouge = (e: PointerEvent) => { if (x !== null) { surAngle(e.clientX - x); x = e.clientX } }
  const haut = () => { x = null }
  canvas.addEventListener('pointerdown', bas)
  canvas.addEventListener('pointermove', bouge)
  canvas.addEventListener('pointerup', haut)
  canvas.addEventListener('pointercancel', haut)
}

/** Mêmes règles pour toutes les scènes : une seule tourne, aucune hors écran, finesse adaptée à l'appareil. */
export interface Vue {
  jouer(): void
  arreter(): void
  /** Dessine une seule image. */
  une(): void
  detruire(): void
  readonly finesse: number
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
addEventListener('pointermove', (e) => { visee[0] = (e.clientX / innerWidth) * 2 - 1; visee[1] = 1 - (e.clientY / innerHeight) * 2 }, { passive: true })
export const suivre = () => { pointeur[0] = amorti(pointeur[0], visee[0]!, 0.05); pointeur[1] = amorti(pointeur[1], visee[1]!, 0.05) }

let active: Vue | null = null

export function vue(canvas: HTMLCanvasElement, source: string, finesse: number, regler: Regler, surImage?: () => void): Vue | null {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' })
  if (!gl) return null
  let prog: WebGLProgram | null = null
  let places: Record<string, WebGLUniformLocation | null> = {}
  const preparer = () => {
    const compiler = (type: number, s: string) => { const o = gl.createShader(type)!; gl.shaderSource(o, s); gl.compileShader(o); return o }
    const p = gl.createProgram()!, v = compiler(gl.VERTEX_SHADER, VS), f = compiler(gl.FRAGMENT_SHADER, source)
    gl.attachShader(p, v); gl.attachShader(p, f); gl.linkProgram(p)
    const bon = gl.getProgramParameter(p, gl.LINK_STATUS)
    if (!bon && !gl.isContextLost()) console.error(gl.getShaderInfoLog(f) || gl.getProgramInfoLog(p))
    gl.deleteShader(v); gl.deleteShader(f)
    if (!bon) return false
    prog = p; places = {}; gl.useProgram(p)
    return true
  }
  if (!preparer()) return null
  const u: U = (n) => (n in places ? places[n]! : (places[n] = gl.getUniformLocation(prog!, n)))

  let id = 0, dernier = 0, lent = 33, n = 0, perdu = false
  const t0 = performance.now()
  const dessiner = (t: number) => {
    if (perdu) return
    const w = Math.max(2, Math.round(canvas.clientWidth * finesse)), h = Math.max(2, Math.round(canvas.clientHeight * finesse))
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
    gl.viewport(0, 0, w, h)
    gl.uniform2f(u('R'), w, h)
    gl.uniform1f(u('T'), ((t - t0) / 1000) % 3600)
    regler(gl, u, t)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    surImage?.()
  }
  const tour = (t: number) => {
    id = requestAnimationFrame(tour)
    if (document.hidden || t - dernier < 30) return
    const dt = t - dernier
    dernier = t
    /* Si l'appareil peine, on réduit la finesse plutôt que la fluidité. */
    if (++n > 12 && dt < 400) { lent = lent * 0.9 + dt * 0.1; if (n % 24 === 0 && lent > 46 && finesse > 0.55) finesse *= 0.84 }
    dessiner(t)
  }
  const perte = (e: Event) => { e.preventDefault(); perdu = true }
  const retour = () => { perdu = !preparer(); if (!perdu) dessiner(performance.now()) }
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

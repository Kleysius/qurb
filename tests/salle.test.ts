import { describe, expect, it, vi } from 'vitest'
import { SALLE } from '../src/scenes/glsl.ts'
import { salle } from '../src/scenes/salle.ts'

/* La salle sans carte graphique : on garde ce qu'elle envoie au programme 3D à chaque image. */
const scene = vi.hoisted(() => ({ image: (_t: number) => ({}) as Record<string, number[]> }))
vi.mock('../src/scenes/moteur.ts', () => ({
  calme: () => false, amorti: (_a: number, b: number) => b, sortie: (t: number) => Math.min(1, Math.max(0, t)), double: (t: number) => Math.min(1, Math.max(0, t)),
  pointeur: [0, 0], suivre: () => {},
  vue: (_c: unknown, _s: string, _f: number, regler: (gl: unknown, u: (n: string) => string, t: number) => void) => {
    scene.image = (t) => {
      const u: Record<string, number[]> = {}, noter = (nom: string, ...v: number[]) => { u[nom] = v }
      regler({ uniform1f: noter, uniform2f: noter, uniform1fv: (n: string, v: Float32Array) => noter(n, ...v), uniform3fv: (n: string, v: number[]) => noter(n, ...v) }, (n) => n, t)
      return u
    }
    return {}
  },
}))
vi.stubGlobal('devicePixelRatio', 1)
const ouvrir = () => salle({ width: 360, height: 757 } as HTMLCanvasElement)!

/** La fonction `cadre` du programme 3D, traduite telle quelle : la part allumée d'une case quand D étoiles le sont. */
function cadreDuProgramme(): (c: { x: number; y: number }, D: number) => number {
  const corps = /float cadre\(vec2 c\)\{(.*)\}$/m.exec(SALLE)![1]!
  const js = corps.replace('int i=int(c.x),j=int(c.y)-14;', 'let i=Math.trunc(c.x),j=Math.trunc(c.y)-14;')
    .replace(/int b\[6\]=int\[6\]\(([^)]*)\),/, 'let b=[$1],').replace(/float\(k\)/g, 'k').replace(/\babs\(/g, 'Math.abs(').replace(/(\d)\.(?!\d)/g, '$1')
  const f = new Function('c', 'D', 'sat', js)
  return (c, D) => f(c, D, (x: number) => Math.min(1, Math.max(0, x)))
}
/** Les cases allumées, avec le centre de leur étoile : même passage de la pierre aux cases que dans le programme. */
const allumeesParLeProgramme = (D: number) => {
  const cadre = cadreDuProgramme(), out: string[] = []
  for (let x = -12; x <= 12; x++) for (let y = 0; y <= 30; y++) if (cadre({ x, y }, D) === 1) out.push(`${((x + 0.5 - 0.5) / 1.62).toFixed(3)} ${((y + 0.5 - 0.1) / 1.62).toFixed(3)}`)
  return out.sort()
}
/** Là où la caméra de salle.ts se pose, au début de la mise en scène de l'étoile `i`. */
const viseeDe = (i: number) => { const s = ouvrir(); s.fin(i); const [x, y] = scene.image(performance.now()).CT!; return `${x!.toFixed(3)} ${y!.toFixed(3)}` }

describe('les étoiles du cadre, passé la trente et unième', () => {
  it('le programme 3D les allume dans l’ordre où la caméra les vise', () => {
    expect(SALLE).toContain('vec2 q=p*1.62+vec2(.5,.1)')
    const visees = Array.from({ length: 34 }, (_, k) => viseeDe(31 + k))
    expect(new Set(visees).size).toBe(34)
    for (let n = 1; n <= 34; n++) expect(allumeesParLeProgramme(n), `${n} allumées`).toEqual(visees.slice(0, n).sort())
    /* Le cadre est alors complet : pas une case de plus, et la caméra revient sur la dernière. */
    expect(allumeesParLeProgramme(99)).toHaveLength(34)
    expect(viseeDe(31 + 40)).toBe(visees[33])
  })
  it.each([[14, 0], [31, 0], [32, 1], [45, 14], [65, 34], [80, 34]])('%i leçons faites : %i étoiles du cadre', (faits, D) => {
    const s = ouvrir(); s.regler({ faits })
    expect(scene.image(0).D).toEqual([D])
  })
  it.each([[32, 0], [45, 13], [80, 33]])('à la fin de la %ie leçon, la dernière étoile part éteinte puis brille', (faits, avant) => {
    const s = ouvrir(); s.regler({ faits })
    const t = performance.now(); s.fin(faits - 1)
    expect(scene.image(t).D).toEqual([avant])
    expect(scene.image(t + 10_000).D).toEqual([avant + 1])
  })
})

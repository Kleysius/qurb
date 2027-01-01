import { beforeEach, describe, expect, it, vi } from 'vitest'
import { medine } from '../src/scenes/medine.ts'

/* La caméra de Médine sans carte graphique : un faux contexte WebGL2 garde ce qui est envoyé au programme. */
const monde = vi.hoisted(() => {
  const m = { t: 0, calme: false }
  vi.stubGlobal('addEventListener', () => {})
  vi.stubGlobal('devicePixelRatio', 1)
  vi.stubGlobal('matchMedia', () => ({ matches: m.calme }))
  return m
})
beforeEach(() => { monde.t = 100_000; monde.calme = false; vi.spyOn(performance, 'now').mockImplementation(() => monde.t) })

type V = [number, number, number]
const BORNES = { ouest: -0.55, est: 0.38 }

function ouvrir(largeur = 430, hauteur = 932) {
  const envoi: Record<string, number[] | number> = {}
  const noter = (n: string, v: number | number[]) => { envoi[n] = typeof v === 'number' ? v : [...v] }
  const gl = new Proxy({ getExtension: () => null, getProgramParameter: () => true, getUniformLocation: (_: unknown, n: string) => n, uniform3fv: noter, uniform1f: noter } as Record<string, unknown>,
    { get: (o, k: string) => o[k] ?? (k === k.toUpperCase() ? k : () => ({})) })
  const canvas = Object.assign(new EventTarget(), { clientWidth: largeur, clientHeight: hauteur, width: 0, height: 0, getContext: () => gl, setPointerCapture: () => {} })
  const scene = medine(canvas as unknown as HTMLCanvasElement)!
  const pointer = (type: string, x: number) => canvas.dispatchEvent(Object.assign(new Event(type), { clientX: x, pointerId: 1 }))
  const image = (ms = 33) => {
    monde.t += ms
    scene.une()
    const co = envoi.CO as V, ct = envoi.CT as V
    return { co, ct, nuit: envoi.N as number, fo: envoi.FO as number, angle: Math.atan2(co[0] - 5, co[2] + 10) }
  }
  const images = (n: number) => Array.from({ length: n }, () => image())
  /** Glisser vers la droite (dx > 0) ou la gauche, d'un seul coup. */
  const glisser = (dx: number) => { pointer('pointerdown', 0); pointer('pointermove', dx); pointer('pointerup', dx) }
  return { scene, pointer, image, images, glisser }
}
const fin = <T>(a: T[]) => a[a.length - 1]!
const distance = (a: V, b: V) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])

/** Abscisse et ordonnée à l'écran, comme le programme les calcule : visible si |x| <= largeur/hauteur et |y| <= 1. */
function aLEcran({ co, ct, fo }: { co: V; ct: V; fo: number }, p: V) {
  const moins = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
  const scal = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
  const croix = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
  const unite = (a: V): V => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l] }
  const f = unite(moins(ct, co)), r = unite(croix(f, [0, 1, 0])), u = croix(r, f), d = moins(p, co)
  return [fo * scal(d, r) / scal(d, f), fo * scal(d, u) / scal(d, f)] as const
}
/* Positions reprises de medineGlsl.ts : axe du dôme, axe du minaret voisin, pointes. */
const DOME: V[] = [[0, 21, -18], [0, 33, -18]], MINARET: V[] = [[16.5, 21, -4.5], [16.5, 50, -4.5]]

describe('caméra de Médine : rotation bornée', () => {
  it.each([['est', -1], ['ouest', 1]] as const)('après un très grand glissement, revient se poser sur la borne %s', (cote, sens) => {
    monde.calme = true
    const s = ouvrir()
    s.image()
    s.glisser(sens * 100_000)
    expect(fin(s.images(300)).angle).toBeCloseTo(BORNES[cote], 3)
  })

  it('un petit glissement tourne de la valeur attendue, et le retour du doigt ramène au même point', () => {
    monde.calme = true
    const s = ouvrir()
    expect(fin(s.images(300)).angle).toBeCloseTo(0, 4)
    s.glisser(-50)
    expect(fin(s.images(300)).angle).toBeCloseTo(0.2, 4)
    s.glisser(50)
    expect(fin(s.images(300)).angle).toBeCloseTo(0, 4)
  })

  it('un doigt levé ou annulé ne fait plus tourner', () => {
    monde.calme = true
    const s = ouvrir()
    s.images(300)
    for (const arret of ['pointerup', 'pointercancel']) {
      s.pointer('pointerdown', 0); s.pointer(arret, 0); s.pointer('pointermove', -50)
    }
    expect(fin(s.images(100)).angle).toBeCloseTo(0, 4)
  })

  /* DÉFAUT : vise part sans limite et angle le suit avant que le rappel n'agisse. Repasser en `it` après correction. */
  it('un long glissement (960 px en moins d’une seconde) ne fait pas passer le minaret devant la coupole', () => {
    const s = ouvrir()
    s.images(300)
    s.pointer('pointerdown', 0)
    const vus = []
    for (let i = 1; i <= 24; i++) { s.pointer('pointermove', -i * 40); vus.push(s.image()) }
    s.pointer('pointerup', -960)
    vus.push(...s.images(60))
    const marges = vus.map((v) => aLEcran(v, [16.5, 21, -4.5])[0] - aLEcran(v, [7.5, 21, -18])[0])
    expect(Math.min(...marges)).toBeGreaterThan(0)
  })
})

describe('caméra de Médine : va-et-vient', () => {
  it('balaie les deux côtés sans dépasser l’arc', () => {
    const s = ouvrir()
    const angles = s.images(3000).map((v) => v.angle)
    const apres = angles.slice(300)
    expect(Math.max(...apres)).toBeGreaterThan(0.2)
    expect(Math.min(...apres)).toBeLessThan(-0.2)
    expect(Math.max(...angles)).toBeLessThan(BORNES.est)
    expect(Math.min(...angles)).toBeGreaterThan(BORNES.ouest)
  })

  it('attend 2,5 secondes après le doigt, puis reprend', () => {
    const s = ouvrir()
    s.glisser(-25)
    /* 2,25 s plus tard la caméra s'est posée là où le doigt l'a menée ; elle ne repart qu'ensuite. */
    expect(fin(s.images(75)).angle).toBeCloseTo(0.1, 2)
    expect(Math.abs(fin(s.images(150)).angle - 0.1)).toBeGreaterThan(0.05)
  })

  it('n’existe pas sous « animations réduites »', () => {
    monde.calme = true
    const s = ouvrir()
    const posee = fin(s.images(300)).co
    expect(distance(fin(s.images(1000)).co, posee)).toBeLessThan(0.001)
  })
})

describe('caméra de Médine : approcher et reculer', () => {
  it.each([false, true])('aller puis retour, animations réduites = %s', (calme) => {
    monde.calme = calme
    const s = ouvrir()
    const loin = fin(s.images(300))
    expect(loin.ct).toEqual([5.5, 19, -10])
    s.scene.approcher(true)
    const depart = s.image(0)
    expect(depart.ct).toEqual(calme ? [6, 27, -12] : [5.5, 19, -10])
    if (!calme) {
      const milieu = s.image(1400)
      expect(milieu.ct[1]).toBeCloseTo(23, 5)
    }
    const pres = s.image(2800)
    expect(pres.ct).toEqual([6, 27, -12])
    expect(distance(pres.co, pres.ct)).toBeLessThan(90)
    s.scene.approcher(false)
    const recul = s.image(2800)
    expect(recul.ct).toEqual([5.5, 19, -10])
    expect(distance(recul.co, recul.ct)).toBeGreaterThan(120)
  })

  /* DÉFAUT : la transition repart toujours d'un bout. Repasser en `it` après correction. */
  it('« Prendre du recul » touché en cours d’approche ne fait pas sauter la caméra', () => {
    const s = ouvrir()
    s.images(300)
    s.scene.approcher(true)
    const avant = s.image(700)
    s.scene.approcher(false)
    const apres = s.image(16)
    expect(distance(avant.co, apres.co)).toBeLessThan(5)
  })
})

describe('caméra de Médine : le dôme et son minaret', () => {
  const ecrans = [[430, 932], [375, 812], [360, 500], [932, 430], [320, 800], [280, 900]] as const
  it.each(ecrans)('restent dans le cadre et séparés, de loin comme de près, en %i x %i', (l, h) => {
    monde.calme = true
    const s = ouvrir(l, h)
    for (const glisse of [0, 100_000, -100_000]) {
      if (glisse) s.glisser(glisse)
      for (const pres of [false, true]) {
        s.scene.approcher(pres)
        const vue = fin(s.images(300))
        for (const p of [...DOME, ...MINARET]) {
          const [x, y] = aLEcran(vue, p)
          expect(Math.abs(x), `x de ${p}`).toBeLessThan(l / h)
          expect(Math.abs(y), `y de ${p}`).toBeLessThan(1)
        }
        /* Le minaret, à droite, ne passe pas devant la coupole (environ 7,5 m de rayon). */
        const bord = aLEcran(vue, [7.5, 21, -18])[0]
        expect(aLEcran(vue, MINARET[0]!)[0]).toBeGreaterThan(bord)
      }
    }
  })
})

describe('caméra de Médine : le soir et la nuit', () => {
  it('va vers la nuit en douceur, puis revient', () => {
    const s = ouvrir()
    expect(s.image().nuit).toBe(0)
    s.scene.regler({ nuit: true })
    expect(s.image().nuit).toBeCloseTo(0.1, 5)
    expect(fin(s.images(200)).nuit).toBeCloseTo(1, 4)
    s.scene.regler({ nuit: false })
    expect(fin(s.images(200)).nuit).toBeCloseTo(0, 4)
  })
})

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

class FauxAudio {
  static tous: FauxAudio[] = []
  static refus: unknown
  src = ''
  onended: null | (() => void) = null
  onerror: null | (() => void) = null
  onplaying: null | (() => void) = null
  onwaiting: null | (() => void) = null
  onpause: null | (() => void) = null
  ended = false
  joues: string[] = []
  pauses = 0
  constructor() { FauxAudio.tous.push(this) }
  play() { this.joues.push(this.src); return FauxAudio.refus ? Promise.reject(FauxAudio.refus) : Promise.resolve() }
  pause() { this.pauses++ }
}

let gardes: Map<string, Response>
let reseau: ReturnType<typeof vi.fn<(u: string) => Promise<Response>>>
let enLigne: { onLine: boolean }

beforeEach(() => {
  vi.resetModules()
  vi.useFakeTimers()
  FauxAudio.tous = []; FauxAudio.refus = undefined
  gardes = new Map()
  reseau = vi.fn(async (u: string) => new Response(u))
  enLigne = { onLine: true }
  let n = 0
  vi.spyOn(URL, 'createObjectURL').mockImplementation(() => `blob:${++n}`)
  vi.stubGlobal('Audio', FauxAudio)
  vi.stubGlobal('navigator', enLigne)
  vi.stubGlobal('fetch', reseau)
  vi.stubGlobal('caches', { open: async () => ({ match: async (u: string) => gardes.get(u)?.clone(), put: async (u: string, r: Response) => { gardes.set(u, r) } }) })
})
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks() })

const charger = () => import('../src/coeur/audio.ts')
const journal = () => {
  const vu: string[] = []
  return { vu, sur: { verset: (i: number) => vu.push(`verset ${i}`), fin: () => vu.push('fin'), erreur: () => vu.push('erreur') } }
}
const lecteur = () => FauxAudio.tous[0]!
const laisserFaire = () => vi.advanceTimersByTimeAsync(0)

describe('récitation', () => {
  it('donne l’adresse EveryAyah du récitateur, sur trois chiffres', async () => {
    const { adresse } = await charger()
    expect(adresse('husary', 1, 7)).toBe('https://everyayah.com/data/Husary_128kbps/001007.mp3')
    expect(adresse('alafasy', 112, 4)).toBe('https://everyayah.com/data/Alafasy_128kbps/112004.mp3')
  })

  it('enchaîne les versets dans l’ordre, puis finit une seule fois', async () => {
    const { reciter } = await charger()
    const { vu, sur } = journal()
    reciter(['a', 'b', 'c'], sur)
    lecteur().onended!(); lecteur().onended!(); lecteur().onended!()
    expect(lecteur().joues).toEqual(['a', 'b', 'c'])
    expect(vu).toEqual(['verset 0', 'verset 1', 'verset 2', 'fin'])
    await vi.advanceTimersByTimeAsync(60_000)
    expect(vu).toHaveLength(4)
  })

  it('l’arrêt coupe le son, la suite et le délai de garde', async () => {
    const { reciter } = await charger()
    const { vu, sur } = journal()
    const arreter = reciter(['a', 'b'], sur)
    arreter(); arreter()
    expect(lecteur().pauses).toBe(1)
    expect([lecteur().onended, lecteur().onerror, lecteur().onplaying, lecteur().onwaiting, lecteur().onpause]).toEqual([null, null, null, null, null])
    await vi.advanceTimersByTimeAsync(60_000)
    expect(vu).toEqual(['verset 0', 'fin'])
  })

  it('une nouvelle lecture arrête la précédente, sur le même lecteur, sans erreur', async () => {
    const { reciter } = await charger()
    const un = journal(), deux = journal()
    const arreterUn = reciter(['a', 'b'], un.sur)
    reciter(['c', 'd'], deux.sur)
    expect(FauxAudio.tous).toHaveLength(1)
    expect(un.vu).toEqual(['verset 0', 'fin'])
    arreterUn()
    lecteur().onended!()
    expect(lecteur().joues).toEqual(['a', 'c', 'd'])
    expect(un.vu).toEqual(['verset 0', 'fin'])
    expect(deux.vu).toEqual(['verset 0', 'verset 1'])
  })

  it('une pause imposée par le téléphone arrête tout, la fin naturelle d’un verset non', async () => {
    const { reciter } = await charger()
    const { vu, sur } = journal()
    reciter(['a', 'b'], sur)
    lecteur().ended = true; lecteur().onpause!(); lecteur().onended!()
    expect(vu).toEqual(['verset 0', 'verset 1'])
    lecteur().ended = false; lecteur().onpause!()
    expect(vu).toEqual(['verset 0', 'verset 1', 'fin'])
  })

  it('le réseau coupé en plein verset finit par prévenir', async () => {
    const { reciter } = await charger()
    const { vu, sur } = journal()
    reciter(['a'], sur)
    lecteur().onplaying!(); await vi.advanceTimersByTimeAsync(30_000)
    lecteur().onwaiting!(); await vi.advanceTimersByTimeAsync(12_000)
    expect(vu).toEqual(['verset 0', 'fin', 'erreur'])
  })

  it('abandonne après 12 s de silence, pas avant', async () => {
    const { reciter } = await charger()
    const { vu, sur } = journal()
    reciter(['a'], sur)
    await vi.advanceTimersByTimeAsync(11_999)
    expect(vu).toEqual(['verset 0'])
    await vi.advanceTimersByTimeAsync(1)
    expect(vu).toEqual(['verset 0', 'fin', 'erreur'])
  })

  it('le délai s’annule quand le son démarre, et repart à chaque verset', async () => {
    const { reciter } = await charger()
    const { vu, sur } = journal()
    reciter(['a', 'b'], sur)
    lecteur().onplaying!()
    await vi.advanceTimersByTimeAsync(60_000)
    expect(vu).toEqual(['verset 0'])
    lecteur().onended!()
    await vi.advanceTimersByTimeAsync(12_000)
    expect(vu).toEqual(['verset 0', 'verset 1', 'fin', 'erreur'])
  })

  it('sans réseau, prévient tout de suite si le verset n’est pas gardé', async () => {
    const { reciter } = await charger()
    const { vu, sur } = journal()
    enLigne.onLine = false
    reciter(['a'], sur)
    expect(vu).toEqual(['fin', 'erreur'])
    expect(lecteur().joues).toEqual([])
    expect(reseau).not.toHaveBeenCalled()
  })

  it('un refus de lecture prévient, mais pas une lecture interrompue', async () => {
    const { reciter } = await charger()
    const a = journal()
    FauxAudio.refus = new DOMException('', 'AbortError')
    reciter(['a'], a.sur)
    await laisserFaire()
    expect(a.vu).toEqual(['verset 0'])
    FauxAudio.refus = new DOMException('', 'NotAllowedError')
    const b = journal()
    reciter(['b'], b.sur)
    await laisserFaire()
    expect(b.vu).toEqual(['verset 0', 'fin', 'erreur'])
  })

  it('un verset écouté est gardé, puis rejoué sans réseau', async () => {
    const { reciter } = await charger()
    reciter(['a'], journal().sur)
    await laisserFaire()
    expect(await gardes.get('a')!.clone().text()).toBe('a')
    enLigne.onLine = false
    const { vu, sur } = journal()
    reciter(['a'], sur)
    expect(vu).toEqual(['verset 0'])
    expect(lecteur().joues.at(-1)).toBe('blob:1')
    expect(reseau).toHaveBeenCalledTimes(1)
  })

  it('après fermeture, ce qui était gardé s’ouvre avant l’appui', async () => {
    const { preparer, reciter } = await charger()
    gardes.set('a', new Response('son'))
    await preparer(['a', 'absent'])
    enLigne.onLine = false
    reciter(['a'], journal().sur)
    expect(lecteur().joues).toEqual(['blob:1'])
  })

  it('une réponse en erreur n’est pas gardée, et sera redemandée', async () => {
    const { reciter } = await charger()
    reseau.mockResolvedValueOnce(new Response('non', { status: 404 }))
    reciter(['a'], journal().sur)
    await laisserFaire()
    expect(gardes.size).toBe(0)
    reciter(['a'], journal().sur)
    await laisserFaire()
    expect(gardes.has('a')).toBe(true)
    expect(reseau).toHaveBeenCalledTimes(2)
  })

  it('un cache refusé n’empêche pas l’écoute en ligne', async () => {
    const { preparer, reciter } = await charger()
    vi.stubGlobal('caches', { open: async () => { throw new Error('refusé') } })
    await expect(preparer(['a'])).resolves.toBeUndefined()
    const { vu, sur } = journal()
    reciter(['a'], sur)
    await laisserFaire()
    expect(vu).toEqual(['verset 0'])
    expect(lecteur().joues).toEqual(['a'])
  })
})

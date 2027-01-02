import { IDBDatabase, IDBFactory } from 'fake-indexeddb'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { etatInitial } from '../src/coeur/etat.ts'
import { terminer } from '../src/coeur/progression.ts'

const ouvrir = async () => { vi.resetModules(); return import('../src/coeur/stockage.ts') }
let temoins: Map<string, string>
beforeEach(() => {
  temoins = new Map()
  vi.stubGlobal('indexedDB', new IDBFactory())
  vi.stubGlobal('localStorage', { getItem: (k: string) => temoins.get(k) ?? null, setItem: (k: string, v: string) => { temoins.set(k, v) } })
})
/** Fait échouer les `fois` prochaines ouvertures de la base, puis la laisse répondre. */
const gener = (fois: number) => {
  const vraie = indexedDB
  vi.stubGlobal('indexedDB', { open: (n: string, v: number) => { if (fois-- > 0) throw new DOMException('occupée', 'UnknownError'); return vraie.open(n, v) } })
}
/** iOS coupe la base dans le dos de l'application. */
const couper = () => vi.spyOn(IDBDatabase.prototype, 'transaction').mockImplementationOnce(() => { throw new DOMException('fermée', 'InvalidStateError') })

describe('stockage', () => {
  it('rend l’état initial au premier lancement', async () => expect(await (await ouvrir()).lire()).toEqual(etatInitial()))
  it('garde la progression après fermeture', async () => {
    await (await ouvrir()).modifier((e) => terminer(e, 1, '2027-01-02', 1))
    expect((await (await ouvrir()).lire()).lecons[1]?.fait).toBe('2027-01-02')
  })
  it('deux fenêtres ouvertes ne s’effacent pas', async () => {
    const a = await ouvrir(), b = await ouvrir()
    await Promise.all([a.lire(), b.lire()])
    await Promise.all([a.modifier((e) => terminer(e, 1, '2027-01-02', 1)), b.modifier((e) => ({ ...e, prieres: { '2027-01-02': [true, false, false, false, false] } }))])
    const e = await a.lire()
    expect(e.lecons[1]).toBeDefined()
    expect(e.prieres['2027-01-02']?.[0]).toBe(true)
  })
  it('une erreur dans le calcul ne détruit rien', async () => {
    const s = await ouvrir()
    await s.modifier((e) => terminer(e, 1, '2027-01-02', 1))
    await expect(s.modifier(() => { throw new Error('bogue') })).rejects.toThrow('bogue')
    expect((await s.lire()).lecons[1]).toBeDefined()
  })
  it('sans stockage, tout marche en mémoire et le dit', async () => {
    vi.stubGlobal('indexedDB', { open() { throw new Error('refusé') } })
    const s = await ouvrir()
    await s.modifier((e) => terminer(e, 1, '2027-01-02', 1))
    expect((await s.lire()).lecons[1]).toBeDefined()
    expect(s.stockageDurable()).toBe(false)
  })
  it('une ouverture qui échoue un instant ne change rien', async () => {
    await (await ouvrir()).modifier((e) => terminer(e, 1, '2027-01-02', 1))
    gener(2)
    const s = await ouvrir()
    expect((await s.lire()).lecons[1]).toBeDefined()
    expect(s.stockageDurable()).toBe(true)
  })
  it('des données existent mais la base ne s’ouvre pas : une erreur, jamais un premier jour', async () => {
    await (await ouvrir()).modifier((e) => terminer(e, 1, '2027-01-02', 1))
    gener(3)
    const s = await ouvrir()
    await expect(s.lire()).rejects.toThrow('occupée')
    expect((await s.lire()).lecons[1]).toBeDefined()
  })
  it('la base coupée en route : l’écriture échoue sans rien oublier, puis remarche', async () => {
    const s = await ouvrir()
    await s.modifier((e) => terminer(e, 1, '2027-01-02', 1))
    couper(); gener(3)
    await expect(s.modifier((e) => terminer(e, 2, '2027-01-03', 1))).rejects.toThrow()
    const e = await s.modifier((e) => terminer(e, 2, '2027-01-03', 1))
    expect(Object.keys(e.lecons)).toEqual(['1', '2'])
  })
  it('la base coupée en route se rouvre aussi pour une restauration', async () => {
    const s = await ouvrir()
    await s.lire()
    couper()
    await s.remplacer(terminer(etatInitial(), 3, '2027-01-02', 1))
    expect((await s.lire()).lecons[3]).toBeDefined()
  })
  it('refuse d’écraser des données abîmées ou plus récentes', async () => {
    const s = await ouvrir()
    await s.modifier((e) => ({ ...e, version: 3 }) as never)
    await expect((await ouvrir()).lire()).rejects.toMatchObject({ code: 'version' })
  })
})

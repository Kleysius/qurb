import { IDBFactory } from 'fake-indexeddb'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { etatInitial } from '../src/coeur/etat.ts'
import { terminer } from '../src/coeur/progression.ts'

const ouvrir = async () => { vi.resetModules(); return import('../src/coeur/stockage.ts') }
beforeEach(() => vi.stubGlobal('indexedDB', new IDBFactory()))

describe('stockage', () => {
  it('rend l’état initial au premier lancement', async () => expect(await (await ouvrir()).lire()).toEqual(etatInitial()))
  it('garde la progression après fermeture', async () => {
    await (await ouvrir()).modifier((e) => terminer(e, 1, '2027-01-02', 1))
    expect((await (await ouvrir()).lire()).jours[1]?.fait).toBe('2027-01-02')
  })
  it('deux fenêtres ouvertes ne s’effacent pas', async () => {
    const a = await ouvrir(), b = await ouvrir()
    await Promise.all([a.lire(), b.lire()])
    await Promise.all([a.modifier((e) => terminer(e, 1, '2027-01-02', 1)), b.modifier((e) => ({ ...e, prieres: { '2027-01-02': [true, false, false, false, false] } }))])
    const e = await a.lire()
    expect(e.jours[1]).toBeDefined()
    expect(e.prieres['2027-01-02']?.[0]).toBe(true)
  })
  it('une erreur dans le calcul ne détruit rien', async () => {
    const s = await ouvrir()
    await s.modifier((e) => terminer(e, 1, '2027-01-02', 1))
    await expect(s.modifier(() => { throw new Error('bogue') })).rejects.toThrow('bogue')
    expect((await s.lire()).jours[1]).toBeDefined()
  })
  it('sans stockage, tout marche en mémoire et le dit', async () => {
    vi.stubGlobal('indexedDB', { open() { throw new Error('refusé') } })
    const s = await ouvrir()
    await s.modifier((e) => terminer(e, 1, '2027-01-02', 1))
    expect((await s.lire()).jours[1]).toBeDefined()
    expect(s.stockageDurable()).toBe(false)
  })
  it('refuse d’écraser des données abîmées ou plus récentes', async () => {
    const s = await ouvrir()
    await s.modifier((e) => ({ ...e, version: 2 }) as never)
    await expect((await ouvrir()).lire()).rejects.toMatchObject({ code: 'version' })
  })
})

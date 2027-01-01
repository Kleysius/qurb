import { IDBFactory } from 'fake-indexeddb'
import { describe, expect, it, vi } from 'vitest'
import { etatInitial, verifier, type Etat } from '../src/coeur/etat.ts'
import { melanger } from '../src/coeur/ordre.ts'
import { questionDe, rappelDu, repondreRappel } from '../src/coeur/rappel.ts'
import { exporter, importer } from '../src/coeur/sauvegarde.ts'

const faits = (...l: [number, string, boolean?][]): Etat => ({ ...etatInitial(), jours: Object.fromEntries(l.map(([n, fait, courte = false]) => [n, { fait, courte, contenu: 1 }])) })

describe('rappel d’un jour passé', () => {
  const e = faits([1, '2027-01-01'])
  it('revient après 1, 7 puis 30 jours, puis plus jamais', () => {
    let x = e
    expect(rappelDu(x, '2027-01-01')).toBeNull()
    for (const [avant, le] of [['2027-01-01', '2027-01-02'], ['2027-01-08', '2027-01-09'], ['2027-02-07', '2027-02-08']] as const) {
      expect(rappelDu(x, avant)).toBeNull()
      expect(rappelDu(x, le)).toBe(1)
      x = repondreRappel(x, 1, true, le)
    }
    expect(rappelDu(x, '2028-01-01')).toBeNull()
  })
  it('un oubli la ramène au lendemain, même après des réussites', () => {
    const x = repondreRappel(repondreRappel(e, 1, true, '2027-01-02'), 1, false, '2027-01-09')
    expect(x.rappels).toEqual({ 1: { palier: 0, prochaine: '2027-01-10' } })
  })
  it('bien répondre en avance ne saute pas de palier', () => {
    const x = repondreRappel(e, 1, true, '2027-01-02')
    expect(repondreRappel(x, 1, true, '2027-01-03')).toEqual(x)
  })
  it('la plus ancienne d’abord, et une seule', () => {
    const x = faits([1, '2027-01-01'], [2, '2027-01-02'], [3, '2027-01-03'])
    expect(rappelDu(x, '2027-01-08')).toBe(1)
    expect(rappelDu(repondreRappel(x, 1, true, '2027-01-08'), '2027-01-09')).toBe(2)
  })
  it('une question manquée repasse devant les journées jamais revues', () => {
    const d = faits([1, '2027-01-01'], [2, '2027-01-02'], [3, '2027-01-03'])
    expect(rappelDu(repondreRappel(d, 1, false, '2027-01-08'), '2027-01-09')).toBe(1)
    expect(rappelDu(repondreRappel(d, 1, true, '2027-01-08'), '2027-01-09')).toBe(2)
  })
  it('une version courte n’a pas montré ses questions : elle n’est pas redemandée', () => expect(rappelDu(faits([1, '2027-01-01', true]), '2027-01-08')).toBeNull())
  it('les deux questions alternent', () => {
    const x = repondreRappel(e, 1, true, '2027-01-02'), y = repondreRappel(x, 1, true, '2027-01-09')
    expect([e, x, y].map((s) => questionDe(s, 1))).toEqual([0, 1, 0])
  })
  it('une échéance absurde, horloge déréglée, est due', () => expect(rappelDu(faits([1, '2031-01-01']), '2027-01-08')).toBe(1))
  it('une journée jamais faite ne se note pas', () => expect(repondreRappel(e, 5, true, '2027-01-08')).toBe(e))
})

describe('rappels dans la sauvegarde', () => {
  it('les données d’avant la deuxième semaine s’ouvrent sans changement', () => { const d = JSON.parse(JSON.stringify(etatInitial())); expect(d).not.toHaveProperty('rappels'); expect(verifier(d)).toEqual(d) })
  it('des rappels corrects sont gardés', () => expect(verifier({ ...etatInitial(), rappels: { 8: { palier: 3, prochaine: '2027-02-01' } } }).rappels).toEqual({ 8: { palier: 3, prochaine: '2027-02-01' } }))
  it.each([[[]], [{ 0: { palier: 0, prochaine: '2027-02-01' } }], [{ 8: { palier: 4, prochaine: '2027-02-01' } }], [{ 8: { palier: 0, prochaine: 'demain' } }], [null]])('refuse %j', (rappels) => expect(() => verifier({ ...etatInitial(), rappels })).toThrow('illisible'))
})

describe('étapes mélangées', () => {
  it.each([4, 5, 6])('à %i, toutes présentes, et jamais la bonne en premier', (n) => {
    expect([...melanger(n)].sort()).toEqual(Array.from({ length: n }, (_, i) => i))
    expect(melanger(n)[0]).not.toBe(0)
    expect(melanger(n)).toEqual(melanger(n))
  })
})

describe('rappel, bornes et persistance', () => {
  const e = faits([1, '2027-01-01'])
  /* Un jour de marge couvre les voyages : au-delà du palier plus un jour, l'horloge est en cause. */
  it('une échéance à deux jours attend, à trois jours elle est due', () => {
    const x = repondreRappel(e, 1, true, '2027-01-02')
    const y = { ...x, rappels: { 1: { palier: 0, prochaine: '2027-01-10' } } }
    expect(rappelDu(y, '2027-01-08')).toBeNull()
    expect(rappelDu(y, '2027-01-07')).toBe(1)
  })
  it('une journée acquise puis manquée à la halte revient au début', () => {
    let x = e
    for (const le of ['2027-01-02', '2027-01-09', '2027-02-08']) x = repondreRappel(x, 1, true, le)
    expect(x.rappels![1]).toEqual({ palier: 3, prochaine: '2027-02-08' })
    expect(repondreRappel(x, 1, true, '2027-03-01')).toBe(x)
    expect(repondreRappel(x, 1, false, '2027-03-01').rappels).toEqual({ 1: { palier: 0, prochaine: '2027-03-02' } })
  })
  it('répondre sur une journée garde les rappels des autres', () => {
    const x = repondreRappel(repondreRappel(faits([1, '2027-01-01'], [2, '2027-01-02']), 1, true, '2027-01-08'), 2, false, '2027-01-08')
    expect(x.rappels).toEqual({ 1: { palier: 1, prochaine: '2027-01-15' }, 2: { palier: 0, prochaine: '2027-01-09' } })
  })
  it.each([undefined, 'mot de passe'])('les rappels reviennent d’une sauvegarde (mot de passe : %s)', async (mdp) => {
    const x = repondreRappel(e, 1, true, '2027-01-02')
    expect((await importer(await exporter(x, mdp), mdp)).rappels).toEqual({ 1: { palier: 1, prochaine: '2027-01-09' } })
  })
  it('des données installées sans rappels en reçoivent un, relu après fermeture', async () => {
    vi.stubGlobal('indexedDB', new IDBFactory())
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} })
    const ouvrir = async () => { vi.resetModules(); return import('../src/coeur/stockage.ts') }
    await (await ouvrir()).modifier(() => e)
    expect((await (await ouvrir()).lire()).rappels).toBeUndefined()
    await (await ouvrir()).modifier((x) => repondreRappel(x, 1, false, '2027-01-08'))
    expect((await (await ouvrir()).lire()).rappels).toEqual({ 1: { palier: 0, prochaine: '2027-01-09' } })
    vi.unstubAllGlobals()
  })
})

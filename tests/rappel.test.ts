import { IDBFactory } from 'fake-indexeddb'
import { describe, expect, it, vi } from 'vitest'
import { ajouter } from '../src/coeur/dates.ts'
import { etatInitial, verifier, type Etat } from '../src/coeur/etat.ts'
import { melanger } from '../src/coeur/ordre.ts'
import { avancer } from '../src/coeur/progression.ts'
import { passerRappel, questionDe, rappelDu, repondreRappel } from '../src/coeur/rappel.ts'
import { exporter, importer } from '../src/coeur/sauvegarde.ts'

const faits = (...l: [number, string, true?][]): Etat => ({ ...etatInitial(), lecons: Object.fromEntries(l.map(([n, fait, courte]) => [n, { fait, contenu: 1, ...(courte && { courte }) }])) })

describe('rappel d’une leçon passée', () => {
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
    expect(x.rappels).toEqual({ 1: { palier: 0, prochaine: '2027-01-10', manques: 1 } })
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
  it('une question manquée repasse devant les leçons jamais revues', () => {
    const d = faits([1, '2027-01-01'], [2, '2027-01-02'], [3, '2027-01-03'])
    expect(rappelDu(repondreRappel(d, 1, false, '2027-01-08'), '2027-01-09')).toBe(1)
    expect(rappelDu(repondreRappel(d, 1, true, '2027-01-08'), '2027-01-09')).toBe(2)
  })
  it('manquée encore et encore, elle laisse passer les autres', () => {
    let x = faits([1, '2027-01-01'], [2, '2027-01-02'], [3, '2027-01-03']), auj = '2027-01-08'
    const posees: number[] = []
    for (let i = 0; i < 5; i++) { const n = rappelDu(x, auj)!; posees.push(n); x = repondreRappel(x, n, n !== 1, auj); auj = ajouter(auj, 1) }
    expect(posees).toEqual([1, 1, 2, 3, 1])
  })
  it('passée, elle n’est pas une erreur et attend derrière les autres', () => {
    let x = passerRappel(faits([1, '2027-01-01'], [2, '2027-01-02']), 1, '2027-01-08')
    expect(x.rappels).toEqual({ 1: { palier: 0, prochaine: '2027-01-09' } })
    expect(rappelDu(x, '2027-01-09')).toBe(2)
    x = repondreRappel(repondreRappel(x, 2, true, '2027-01-09'), 1, false, '2027-01-10')
    expect(passerRappel(x, 1, '2027-01-11').rappels[1]).not.toHaveProperty('manques')
    const su = repondreRappel(x, 1, true, '2027-01-11')
    expect(passerRappel(su, 1, '2027-01-11')).toBe(su)
  })
  it('une seule question par journée, répondue, manquée ou passée', () => {
    const x = faits([1, '2027-01-01'], [2, '2027-01-02'])
    for (const y of [repondreRappel(x, 1, true, '2027-01-08'), repondreRappel(x, 1, false, '2027-01-08'), passerRappel(x, 1, '2027-01-08')]) { expect(rappelDu(y, '2027-01-08')).toBeNull(); expect(rappelDu(y, '2027-01-09')).not.toBeNull() }
  })
  it('une version courte n’a pas montré ses questions : elle n’est pas redemandée', () => expect(rappelDu(faits([1, '2027-01-01', true]), '2027-01-08')).toBeNull())
  it('les deux questions alternent', () => {
    const x = repondreRappel(e, 1, true, '2027-01-02'), y = repondreRappel(x, 1, true, '2027-01-09')
    expect([e, x, y].map((s) => questionDe(s, 1))).toEqual([0, 1, 0])
  })
  it('une échéance absurde, horloge déréglée, est due', () => expect(rappelDu(faits([1, '2031-01-01']), '2027-01-08')).toBe(1))
  it('une leçon jamais faite ne se note pas', () => expect(repondreRappel(e, 5, true, '2027-01-08')).toBe(e))
})

describe('rappels dans la sauvegarde', () => {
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
  it('une leçon acquise puis manquée revient au début', () => {
    let x = e
    for (const le of ['2027-01-02', '2027-01-09', '2027-02-08']) x = repondreRappel(x, 1, true, le)
    expect(x.rappels[1]).toEqual({ palier: 3, prochaine: '2027-02-08' })
    expect(repondreRappel(x, 1, true, '2027-03-01')).toBe(x)
    expect(repondreRappel(x, 1, false, '2027-03-01').rappels).toEqual({ 1: { palier: 0, prochaine: '2027-03-02', manques: 1 } })
  })
  it('répondre sur une leçon garde les rappels des autres', () => {
    const x = repondreRappel(repondreRappel(faits([1, '2027-01-01'], [2, '2027-01-02']), 1, true, '2027-01-08'), 2, false, '2027-01-08')
    expect(x.rappels).toEqual({ 1: { palier: 1, prochaine: '2027-01-15' }, 2: { palier: 0, prochaine: '2027-01-09', manques: 1 } })
  })
  it.each([undefined, 'mot de passe'])('les rappels reviennent d’une sauvegarde (mot de passe : %s)', async (mdp) => {
    const x = repondreRappel(e, 1, true, '2027-01-02')
    expect((await importer(await exporter(x, mdp), mdp)).rappels).toEqual({ 1: { palier: 1, prochaine: '2027-01-09' } })
  })
  it('un rappel noté se relit après fermeture', async () => {
    vi.stubGlobal('indexedDB', new IDBFactory())
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} })
    const ouvrir = async () => { vi.resetModules(); return import('../src/coeur/stockage.ts') }
    await (await ouvrir()).modifier(() => e)
    expect((await (await ouvrir()).lire()).rappels).toEqual({})
    await (await ouvrir()).modifier((x) => repondreRappel(x, 1, false, '2027-01-08'))
    expect(await (await ouvrir()).lire()).toMatchObject({ rappelLe: '2027-01-08', rappels: { 1: { palier: 0, prochaine: '2027-01-09', manques: 1 } } })
    vi.unstubAllGlobals()
  })
})

describe('tout ce qu’écrit la version 2 se relit', () => {
  /* Écrit par les fonctions de l'application, avec chaque champ facultatif. */
  let e = faits([1, '2027-01-01'], [2, '2027-01-02', true], [3, '2027-01-03'])
  e = avancer(e, 10, '2027-01-08', { etape: 5, fautes: [5, 0] })
  e = repondreRappel(e, 1, false, '2027-01-08')
  e = passerRappel(e, 3, '2027-01-09')
  it.each([undefined, 'mot de passe'])('sauvegardé puis restauré à l’identique (mot de passe : %s)', async (mdp) => {
    expect(e).toMatchObject({ derniere: 10, rappelLe: '2027-01-09', enCours: { 10: { fautes: [5, 0] } }, lecons: { 2: { courte: true } }, rappels: { 1: { manques: 1 } } })
    expect(await importer(await exporter(e, mdp), mdp)).toEqual(e)
  })
})

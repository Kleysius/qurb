import { IDBFactory } from 'fake-indexeddb'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ORDRE } from '../contenu/rubriques.ts'
import { verifier, type Etat } from '../src/coeur/etat.ts'
import { conseil } from '../src/coeur/progression.ts'
import { rappelDu } from '../src/coeur/rappel.ts'
import { exporter, importer } from '../src/coeur/sauvegarde.ts'
/* Écrit par la version en ligne avant celle-ci (commit 0aa3b9d), jouée pour de vrai dans un navigateur. */
import v1 from './etats-v1.json'

const { fichier, fichierProtege, ...etats } = v1
type V1 = { jours: Record<string, { fait: string; courte: boolean; contenu: number }>; enCours: null | { jour: number; etape: number }; rappels?: Record<string, { palier: number; prochaine: string }> } & Pick<Etat, 'prieres' | 'revisions' | 'reglages' | 'accueilVu' | 'seancesSauvees'>
const copie = (o: unknown) => JSON.parse(JSON.stringify(o))

describe.each(Object.entries(etats) as unknown as [string, V1][])('données de la version en ligne : %s', (_nom, avant) => {
  const e = verifier(copie(avant))
  it('chaque journée faite est une leçon terminée, à la même date', () => {
    expect(Object.fromEntries(Object.entries(e.lecons).map(([n, l]) => [n, [l.fait, l.contenu, !!l.courte]]))).toEqual(Object.fromEntries(Object.entries(avant.jours).map(([n, j]) => [n, [j.fait, j.contenu, j.courte]])))
  })
  it('prières, révisions, réglages et sauvegarde ne changent pas', () => {
    for (const k of ['prieres', 'revisions', 'reglages', 'accueilVu', 'seancesSauvees'] as const) expect(e[k]).toEqual(avant[k])
  })
  it('les rappels gardent leur palier et leur date', () => {
    expect(Object.fromEntries(Object.entries(e.rappels).map(([n, r]) => [n, { palier: r.palier, prochaine: r.prochaine }]))).toEqual(avant.rappels ?? {})
  })
  it('la donnée convertie se relit à l’identique', () => expect(verifier(copie(e))).toEqual(e))
  it('ne touche pas à l’original', () => { const x = copie(avant); verifier(x); expect(x).toEqual(avant) })
})

describe('conversion', () => {
  it('la leçon commencée reprend à son étape, et c’est elle qu’on propose', () => {
    const e = verifier(copie(etats.enCours))
    expect(e.enCours).toEqual({ 2: { etape: 3, vu: '2027-01-03' } })
    expect(conseil(e, ORDRE)).toEqual({ lecon: 2, reprise: true })
  })
  it('après sept jours et un, la neuvième est proposée', () => expect(conseil(verifier(copie(etats.septPlusUn)), ORDRE)).toEqual({ lecon: 9, reprise: false }))
  it('une question manquée avant repasse devant', () => expect(rappelDu(verifier(copie(etats.septPlusUn)), '2027-01-10')).toBe(1))
  it('une séance ouverte sans avancer n’est pas « commencée »', () => expect(verifier({ ...copie(etats.vierge), enCours: { jour: 1, etape: 0, debut: '2027-01-02' } }).enCours).toEqual({}))
  it('une journée déjà finie ne redevient pas « commencée », une courte peut se compléter', () => {
    const enCours = { jour: 1, etape: 2, debut: '2027-01-03' }
    expect(verifier({ ...copie(etats.enCours), enCours }).enCours).toEqual({})
    expect(verifier({ ...copie(etats.courte), enCours }).enCours).toEqual({ 1: { etape: 2, vu: '2027-01-03' } })
  })
  it.each([
    ['jours', { jours: { 1: { fait: 'hier', courte: false, contenu: 1 } } }], ['numéro', { jours: { 0: { fait: '2027-01-02', courte: false, contenu: 1 } } }],
    ['séance en cours', { enCours: { jour: 1, etape: -1, debut: '2027-01-02' } }], ['rappels', { rappels: { 1: { palier: 9, prochaine: '2027-01-02' } } }], ['rappels vides', { rappels: null }], ['prières', { prieres: [] }],
  ])('refuse une ancienne donnée abîmée : %s', (_n, plus) => expect(() => verifier({ ...copie(etats.vierge), ...plus })).toThrow('illisible'))
  it.each([
    ['étape 0', { enCours: { 1: { etape: 0, vu: '2027-01-02' } } }], ['rang', { enCours: { 1: { etape: 2, vu: '2027-01-02', rang: -1 } } }], ['étape 6', { enCours: { 1: { etape: 6, vu: '2027-01-02' } } }], ['fautes', { enCours: { 1: { etape: 3, vu: '2027-01-02', fautes: ['a'] } } }],
    ['leçon', { lecons: { 1: { fait: '2027-01-02' } } }], ['courte', { lecons: { 1: { fait: '2027-01-02', contenu: 1, courte: false } } }], ['rappels absents', { rappels: undefined }], ['derniere', { derniere: 0 }], ['rappelLe', { rappelLe: 'hier' }], ['manques', { rappels: { 1: { palier: 0, prochaine: '2027-01-02', manques: 0 } } }],
  ])('refuse une donnée abîmée : %s', (_n, plus) => expect(() => verifier({ ...verifier(copie(etats.vierge)), ...plus })).toThrow('illisible'))
  it('refuse une version plus récente', () => expect(() => verifier({ version: 3 })).toThrow('version'))
})

describe('anciens fichiers de sauvegarde', () => {
  const attendu = { ...verifier(copie(etats.complet)) }
  it('sans mot de passe', async () => expect(await importer(fichier)).toEqual({ ...attendu, seancesSauvees: 14 }))
  it('avec mot de passe', async () => expect(await importer(fichierProtege, 'essai')).toEqual({ ...attendu, seancesSauvees: 14 }))
  it('puis resauvegardés par la nouvelle version', async () => { const e = await importer(fichier); expect(await importer(await exporter(e))).toEqual(e) })
})

describe('sur le téléphone', () => {
  beforeEach(() => { vi.stubGlobal('indexedDB', new IDBFactory()); vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} }) })
  const brut = (ecrire?: unknown, cle = 'etat') => new Promise<unknown>((ok, ko) => {
    const r = indexedDB.open('qurb', 1)
    r.onupgradeneeded = () => r.result.createObjectStore('qurb')
    r.onerror = ko
    r.onsuccess = () => { const t = r.result.transaction('qurb', 'readwrite'), m = t.objectStore('qurb'); if (ecrire) m.put(ecrire, cle); const g = m.get(cle); t.oncomplete = () => { r.result.close(); ok(g.result) } }
  })
  const ouvrir = async () => { vi.resetModules(); return import('../src/coeur/stockage.ts') }
  it('lire ne réécrit rien ; la première écriture garde l’original à côté, une fois pour toutes', async () => {
    await brut(etats.complet)
    const s = await ouvrir()
    expect(Object.keys((await s.lire()).lecons)).toHaveLength(14)
    expect(await brut()).toEqual(etats.complet)
    await s.modifier((e) => ({ ...e, accueilVu: true }))
    await s.modifier((e) => ({ ...e, seancesSauvees: 3 }))
    expect(await brut()).toMatchObject({ version: 2, seancesSauvees: 3 })
    expect(await brut(undefined, 'etat-v1')).toEqual(etats.complet)
    /* Une fenêtre restée à l'ancienne version restaure un vieux fichier : l'original du téléphone n'est pas écrasé. */
    await brut(etats.courte)
    await s.modifier((e) => e)
    expect(await brut(undefined, 'etat-v1')).toEqual(etats.complet)
  })
  it('un calcul qui échoue laisse l’ancienne donnée en place', async () => {
    await brut(etats.complet)
    await expect((await ouvrir()).modifier(() => { throw new Error('bogue') })).rejects.toThrow('bogue')
    expect(await brut()).toEqual(etats.complet)
    expect(await brut(undefined, 'etat-v1')).toBeUndefined()
  })
})

describe('conversion, aux bornes de ce que l’ancienne version acceptait', () => {
  const avant = {
    ...copie(etats.vierge),
    jours: { 365: { fait: '2027-01-02', courte: false, contenu: 1 } },
    seancesSauvees: 365,
    rappels: { 1: { palier: 0, prochaine: '2027-01-12' }, 2: { palier: 2, prochaine: '2027-01-05' } },
  }
  it('une étape au-delà des leçons d’alors est ramenée à la dernière question, rien n’est refusé', () => {
    const e = verifier({ ...copie(avant), enCours: { jour: 364, etape: 20, debut: '2027-01-03' } })
    expect(e.enCours).toEqual({ 364: { etape: 4, vu: '2027-01-03' } })
    expect(e.lecons).toEqual({ 365: { fait: '2027-01-02', contenu: 1 } })
    expect(e.seancesSauvees).toBe(365)
    expect(verifier(copie(e))).toEqual(e)
  })
  it('seule une question manquée, au premier palier, est marquée comme telle', () => {
    expect(verifier(copie(avant)).rappels).toEqual({ 1: { palier: 0, prochaine: '2027-01-12', manques: 1 }, 2: { palier: 2, prochaine: '2027-01-05' } })
  })
  it('manquée avant la mise à jour, elle passe devant une leçon due depuis plus longtemps', () => {
    const e = verifier({ ...copie(avant), jours: { 1: { fait: '2027-01-09', courte: false, contenu: 1 }, 3: { fait: '2027-01-02', courte: false, contenu: 1 } }, rappels: { 1: { palier: 0, prochaine: '2027-01-10' } } })
    expect(rappelDu(e, '2027-01-11')).toBe(1)
  })
})

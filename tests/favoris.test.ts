import { describe, expect, it } from 'vitest'
import { etatInitial, verifier, type Etat } from '../src/coeur/etat.ts'
import { cleLecon, estFavori, garderFavori } from '../src/coeur/favoris.ts'
import { exporter, importer } from '../src/coeur/sauvegarde.ts'
/* Écrit par la version en ligne avant les favoris (commit f368540), jouée pour de vrai dans un navigateur. */
import v2 from './etats-v2.json'

const copie = <T>(o: T): T => JSON.parse(JSON.stringify(o))
const avec = (...favoris: string[]): Etat => ({ ...etatInitial(), favoris })

describe('données v2 de la version en ligne', () => {
  it.each(['enRoute', 'complet'] as const)('%s s’ouvre à l’identique', (nom) => expect(verifier(copie(v2[nom]))).toStrictEqual(v2[nom]))
  it('son fichier de sauvegarde se restaure', async () => expect(await importer(v2.fichier)).toEqual({ ...v2.complet, seancesSauvees: 14 }))
  it('reçoit un premier favori sans rien changer d’autre', () => expect(verifier(copie(garderFavori(v2.complet as Etat, 'lecon:3', true)))).toStrictEqual({ ...v2.complet, favoris: ['lecon:3'] }))
})

describe('favoris', () => {
  it('se gardent dans l’ordre, se retirent, et ne se doublent pas', () => {
    let e = garderFavori(garderFavori(etatInitial(), cleLecon(5), true), cleLecon(2), true)
    expect(e.favoris).toEqual(['lecon:5', 'lecon:2'])
    expect(garderFavori(e, cleLecon(5), true)).toBe(e)
    e = garderFavori(e, cleLecon(5), false)
    expect([estFavori(e, cleLecon(5)), estFavori(e, cleLecon(2))]).toEqual([false, true])
    expect(garderFavori(e, cleLecon(5), false)).toBe(e)
  })
  it('passent par la sauvegarde', async () => { const e = avec('lecon:3', 'lecon:14'); expect(await importer(await exporter(e, 'essai'), 'essai')).toEqual(e) })
  it('un genre venu d’une version plus récente est gardé tel quel', () => {
    const e = verifier(avec('texte:hadith.5496', 'lecon:3', 'verset:2:255'))
    expect(garderFavori(e, 'lecon:3', false).favoris).toEqual(['texte:hadith.5496', 'verset:2:255'])
  })
  it.each([['une liste absente', null], ['un nombre', [3]], ['une clé sans genre', ['3']], ['un doublon', ['lecon:3', 'lecon:3']], ['un texte trop long', [`lecon:${'1'.repeat(60)}`]]])('refuse %s', (_n, favoris) => expect(() => verifier({ ...etatInitial(), favoris })).toThrow('illisible'))
})

describe('favoris d’une version plus récente, de sauvegarde en restauration', () => {
  it('ni perdus ni refusés, même après un ajout et un retrait', async () => {
    const recu = await importer(await exporter(avec('texte:hadith.5496', 'verset:2:255'), 'essai'), 'essai')
    const puis = garderFavori(garderFavori(recu, cleLecon(3), true), cleLecon(3), false)
    expect(puis.favoris).toEqual(['texte:hadith.5496', 'verset:2:255'])
    expect((await importer(await exporter(puis))).favoris).toEqual(['texte:hadith.5496', 'verset:2:255'])
  })
})

import { describe, expect, it } from 'vitest'
import { ORDRE } from '../contenu/rubriques.ts'
import { ajouter, ecart, jourLocal } from '../src/coeur/dates.ts'
import { etatInitial, type Etat } from '../src/coeur/etat.ts'
import { avancer, conseil, relire, terminer } from '../src/coeur/progression.ts'
import { repondreRevision, revisionsDues } from '../src/coeur/revision.ts'

describe('dates', () => {
  it('suit l’heure locale, pas UTC', () => expect(jourLocal(new Date(2027, 0, 31, 23, 59))).toBe('2027-01-31'))
  it('passe les mois, les années et le 29 février', () => {
    expect(ajouter('2027-01-31', 1)).toBe('2027-02-01')
    expect(ajouter('2028-02-28', 1)).toBe('2028-02-29')
    expect(ajouter('2027-12-31', 60)).toBe('2028-02-29')
  })
  it('compte juste à travers les changements d’heure', () => {
    expect(ecart('2027-03-27', '2027-03-29')).toBe(2)
    expect(ecart('2027-10-30', '2027-11-01')).toBe(2)
  })
})

describe('progression', () => {
  const J = '2027-01-02'
  const faire = (e: Etat, ...l: number[]) => l.reduce((x, n) => terminer(x, n, J, 1), e)
  const propose = (...l: number[]) => conseil(faire(etatInitial(), ...l), ORDRE)
  it('commence par « Il est tout proche »', () => expect(propose()).toEqual({ lecon: 1, reprise: false }))
  it('suit la rubrique où il était, en revenant à son début', () => {
    expect(propose(1)).toEqual({ lecon: 2, reprise: false })
    expect(propose(1, 2)?.lecon).toBe(7)
    expect(propose(10)?.lecon).toBe(11)
    expect(propose(11, 10)?.lecon).toBe(12)
    expect(propose(14)?.lecon).toBe(4)
    expect(propose(13)?.lecon).toBe(5)
  })
  it('une rubrique finie, la première leçon à faire d’une autre, dans un seul ordre', () => {
    expect(propose(1, 2, 7)?.lecon).toBe(5)
    expect(propose(3)?.lecon).toBe(1)
    expect(propose(1, 2, 7, 5, 8, 9, 10, 11, 12, 13)?.lecon).toBe(4)
    expect(propose(1, 2, 3, 4, 5, 6, 7)?.lecon).toBe(8)
  })
  it('ne propose rien quand tout est fait, et reprend dès qu’une leçon s’ajoute', () => {
    const e = faire(etatInitial(), 1, 2, 3)
    expect(conseil(e, [[1, 2], [3]])).toBeNull()
    expect(conseil(e, [[1, 2], [3], [4]])).toEqual({ lecon: 4, reprise: false })
  })
  it('plusieurs leçons commencées gardent chacune leur étape ; la dernière ouverte passe devant', () => {
    let e = avancer(etatInitial(), 5, '2027-01-02', { etape: 2 })
    e = avancer(e, 3, '2027-01-02', { etape: 4, fautes: [0] })
    expect(e.enCours).toEqual({ 5: { etape: 2, vu: '2027-01-02' }, 3: { etape: 4, vu: '2027-01-02', fautes: [0] } })
    expect(conseil(e, ORDRE)).toEqual({ lecon: 3, reprise: true })
    e = terminer(e, 3, '2027-01-03', 1)
    expect(e.enCours).toEqual({ 5: { etape: 2, vu: '2027-01-02' } })
    expect(conseil(e, ORDRE)).toEqual({ lecon: 5, reprise: true })
  })
  it('entre deux leçons laissées en route, la plus récente', () => {
    let e = avancer(avancer(etatInitial(), 2, '2027-01-02', { etape: 1 }), 9, '2027-01-05', { etape: 1 })
    e = faire(e, 12)
    expect(conseil(e, ORDRE)?.lecon).toBe(9)
  })
  it('avancer garde les questions manquées', () => {
    const e = avancer(avancer(etatInitial(), 1, J, { etape: 3 }), 1, J, { fautes: [0] })
    expect(avancer(e, 1, J, { etape: 4 }).enCours[1]).toEqual({ etape: 4, vu: J, fautes: [0] })
  })
  it('la place dans une pratique en plusieurs temps est gardée, puis oubliée à l’étape suivante', () => {
    const e = avancer(avancer(etatInitial(), 14, J, { etape: 2 }), 14, J, { rang: 2 })
    expect(avancer(e, 14, J, { fautes: [1] }).enCours[14]).toEqual({ etape: 2, rang: 2, fautes: [1], vu: J })
    expect(avancer(e, 14, J, { etape: 3 }).enCours[14]).toStrictEqual({ etape: 3, vu: J })
  })
  it('une leçon finie dans une autre fenêtre ne redevient pas commencée', () => { const e = faire(etatInitial(), 1); expect(avancer(e, 1, J, { etape: 3 })).toBe(e) })
  it('refaire une leçon garde sa date', () => expect(terminer(faire(etatInitial(), 1), 1, '2027-01-05', 2).lecons[1]).toEqual({ fait: J, contenu: 2 }))
  it('relire ne retient que la version lue', () => {
    const e = avancer(faire(etatInitial(), 1), 2, J, { etape: 3 })
    expect(relire(e, 1, 2)).toEqual({ ...e, lecons: { 1: { fait: J, contenu: 2 } } })
    expect(relire(e, 5, 2)).toBe(e)
  })
  it('une ancienne version courte se complète, à sa date', () => {
    const e: Etat = { ...etatInitial(), lecons: { 1: { fait: J, contenu: 1, courte: true } } }
    const f = avancer(e, 1, '2027-01-05', { etape: 2 })
    expect(f.enCours[1]?.etape).toBe(2)
    expect(terminer(f, 1, '2027-01-05', 1).lecons[1]).toEqual({ fait: J, contenu: 1 })
  })
  it('ne modifie jamais l’état reçu', () => {
    const e = Object.freeze({ ...etatInitial(), lecons: Object.freeze({}), enCours: Object.freeze({}) })
    expect(() => terminer(avancer(e, 1, J, { etape: 1 }), 1, J, 1)).not.toThrow()
  })
})

describe('révision espacée', () => {
  it('suit 1, 3, 7, 14, 30, 60 puis reste à 60', () => {
    let e = etatInitial(), auj = '2027-01-01'
    const ecarts: number[] = []
    for (let i = 0; i < 7; i++) { e = repondreRevision(e, '112', true, auj); const p = e.revisions['112']!.prochaine; ecarts.push(ecart(auj, p)); auj = p }
    expect(ecarts).toEqual([1, 3, 7, 14, 30, 60, 60])
  })
  it('repart du début après un oubli', () => {
    let e = etatInitial()
    for (const j of ['2027-01-01', '2027-01-02', '2027-01-05']) e = repondreRevision(e, '112', true, j)
    e = repondreRevision(e, '112', false, '2027-01-12')
    expect(e.revisions['112']).toEqual({ palier: 0, prochaine: '2027-01-13' })
  })
  it('réviser en avance ne saute pas de palier', () => {
    const e = repondreRevision(repondreRevision(etatInitial(), '112', true, '2027-01-01'), '112', true, '2027-01-01')
    expect(e.revisions['112']).toEqual({ palier: 0, prochaine: '2027-01-02' })
  })
  it('liste ce qui est dû, le plus ancien d’abord', () => {
    let e = repondreRevision(etatInitial(), '1', true, '2027-01-02')
    e = repondreRevision(e, '112', true, '2027-01-01')
    expect(revisionsDues(e, '2027-01-01')).toEqual([])
    expect(revisionsDues(e, '2027-01-02')).toEqual(['112'])
    expect(revisionsDues(e, '2027-02-01')).toEqual(['112', '1'])
  })
  it('une échéance plus lointaine que son palier vient d’une horloge avancée : elle est due', () => {
    const e = { ...etatInitial(), revisions: { '112': { palier: 0, prochaine: '2027-02-21' } } }
    expect(revisionsDues(e, '2027-01-02')).toEqual(['112'])
  })
  it('une échéance absurde (horloge déréglée) est ramenée à aujourd’hui', () => {
    const e = repondreRevision(etatInitial(), '112', true, '2031-01-01')
    expect(revisionsDues(e, '2027-01-02')).toEqual(['112'])
  })
})

describe('choix de la leçon à reprendre', () => {
  const J = '2027-01-02'
  it('le même jour, la dernière avancée passe devant, même si son numéro est plus grand', () => {
    const e = avancer(avancer(etatInitial(), 3, J, { etape: 1 }), 5, J, { etape: 1 })
    expect(conseil(e, ORDRE)).toEqual({ lecon: 5, reprise: true })
    expect(conseil(avancer(e, 3, J, {}), ORDRE)).toEqual({ lecon: 3, reprise: true })
  })
  it('une leçon commencée que cette version n’a pas est laissée de côté', () => {
    const e = avancer(etatInitial(), 99, J, { etape: 2 })
    expect(conseil(e, ORDRE)).toEqual({ lecon: 1, reprise: false })
  })
})

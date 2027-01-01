import { describe, expect, it } from 'vitest'
import { ajouter, ecart, jourLocal } from '../src/coeur/dates.ts'
import { etatInitial } from '../src/coeur/etat.ts'
import { avancer, commencer, quitter, situation, terminer } from '../src/coeur/progression.ts'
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
  const faire = (n: number, auj: string, e = etatInitial()) => terminer(commencer(e, n, auj), n, auj, 1)
  it('commence au jour 1', () => expect(situation(etatInitial(), '2027-01-02', 7)).toEqual({ type: 'seance', jour: 1 }))
  it('une seule nouvelle séance par jour', () => {
    const e = faire(1, '2027-01-02')
    expect(situation(e, '2027-01-02', 7)).toEqual({ type: 'demain', jour: 2 })
    expect(situation(e, '2027-01-03', 7)).toEqual({ type: 'seance', jour: 2 })
  })
  it('reprend où il en était après une longue absence', () => expect(situation(faire(1, '2027-01-02'), '2027-02-11', 7)).toEqual({ type: 'seance', jour: 2 }))
  it('annonce la fin du contenu, le soir même comme plus tard', () => {
    let e = etatInitial()
    for (let n = 1; n <= 7; n++) e = faire(n, ajouter('2027-01-01', n), e)
    expect(situation(e, '2027-01-08', 7).type).toBe('fini')
    expect(situation(e, '2027-03-01', 7).type).toBe('fini')
  })
  it('une horloge mal réglée dans le futur ne bloque pas', () => {
    const e = faire(1, '2030-05-01')
    expect(situation(e, '2027-01-03', 7)).toEqual({ type: 'seance', jour: 2 })
  })
  it('un voyage vers l’ouest (un jour de recul) n’ouvre pas deux séances', () => expect(situation(faire(1, '2027-01-03'), '2027-01-02', 7).type).toBe('demain'))
  it('une séance finie après minuit compte pour le jour du début', () => {
    const e = terminer(commencer(etatInitial(), 1, '2027-01-02'), 1, '2027-01-03', 1)
    expect(e.jours[1]?.fait).toBe('2027-01-02')
    expect(situation(e, '2027-01-03', 7)).toEqual({ type: 'seance', jour: 2 })
  })
  it('une séance laissée ouverte plusieurs jours compte pour le jour où elle est finie', () => {
    const e = terminer(commencer(etatInitial(), 1, '2027-01-02'), 1, '2027-01-09', 1)
    expect(e.jours[1]?.fait).toBe('2027-01-09')
  })
  it('garde l’étape en cours, et la reprend', () => {
    const e = avancer(commencer(etatInitial(), 1, '2027-01-02'), 2)
    expect(e.enCours).toEqual({ jour: 1, etape: 2, debut: '2027-01-02' })
    expect(commencer(e, 1, '2027-01-02').enCours?.etape).toBe(2)
    expect(commencer(e, 1, '2027-01-04').enCours).toEqual({ jour: 1, etape: 2, debut: '2027-01-04' })
    expect(quitter(e).enCours).toEqual(e.enCours)
  })
  it('refaire un jour ne change ni sa date ni le suivant', () => {
    const e = faire(1, '2027-01-02')
    const f = terminer(commencer(e, 1, '2027-01-05'), 1, '2027-01-05', 2)
    expect(f.jours[1]).toEqual({ fait: '2027-01-02', courte: false, contenu: 2 })
    expect(f.enCours).toBeNull()
    expect(situation(f, '2027-01-05', 7)).toEqual({ type: 'seance', jour: 2 })
  })
  it('une séance courte refaite en entier devient complète', () => {
    const e = terminer(etatInitial(), 1, '2027-01-02', 1, true)
    expect(e.jours[1]?.courte).toBe(true)
    expect(terminer(e, 1, '2027-01-03', 1).jours[1]?.courte).toBe(false)
    expect(terminer(faire(1, '2027-01-02'), 1, '2027-01-03', 1, true).jours[1]?.courte).toBe(false)
  })
  it('relire une ancienne journée ne perd pas la séance en cours', () => {
    const e = avancer(commencer(faire(1, '2027-01-02'), 2, '2027-01-03'), 3)
    expect(terminer(e, 1, '2027-01-03', 1).enCours).toEqual({ jour: 2, etape: 3, debut: '2027-01-03' })
  })
  it('ne modifie jamais l’état reçu', () => {
    const e = Object.freeze({ ...etatInitial(), jours: Object.freeze({}) })
    expect(() => faire(1, '2027-01-02', e)).not.toThrow()
  })
})

it('une version courte faite le lendemain d’une séance entamée compte pour le jour même', () => {
  const e = terminer(commencer(etatInitial(), 1, '2027-01-02'), 1, '2027-01-03', 1, true)
  expect(e.jours[1]?.fait).toBe('2027-01-03')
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

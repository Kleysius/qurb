import { describe, expect, it } from 'vitest'
import coran from '../sources/coran.json'
import empreintes from '../sources/empreintes.json'
import hadiths from '../sources/hadiths.json'
import { degreAdmis, empreinte, recueilAdmis } from '../sources/regles.ts'

const attendues = empreintes as Record<string, string>
const textes = [
  ...Object.entries(coran.versets).map(([k, t]) => [`coran:${k}`, t] as const),
  ...Object.entries(hadiths).map(([k, t]) => [`hadith:${k}`, t] as const),
]

describe('textes sources', () => {
  it('sont tous au manifeste, et rien de plus', () => {
    expect(textes.map(([k]) => k).sort()).toEqual(Object.keys(attendues).sort())
  })
  it.each(textes)('%s est identique à l’original et complet', (cle, t) => {
    expect(empreinte(t)).toBe(attendues[cle])
    expect(t.ar).toMatch(/[\u0621-\u064A]/)
    expect(t.fr.length).toBeGreaterThan(5)
    expect(t.explication.length).toBeGreaterThan(20)
  })
  it.each(Object.values(hadiths))('hadith $id respecte le filtre', (h) => {
    expect(recueilAdmis(h.attribution)).toBe(true)
    expect(degreAdmis(h.degre)).toBe(true)
  })
})

describe('filtre des hadiths', () => {
  it.each(["Rapporté par Al-Bukhârî et Muslim", "Rapporté par Abû Dâwud", "Rapporté par An-Nassâ'î", 'Rapporté par At-Tirmidhî', 'Rapporté par Ibn Mâjah'])('admet « %s »', (a) => expect(recueilAdmis(a)).toBe(true))
  it.each(['Rapporté par Ibn Khuzaymah', 'Rapporté par Aḥmad', 'Rapporté par Ad-Dâraqutnî'])('écarte « %s »', (a) => expect(recueilAdmis(a)).toBe(false))
  it('ne garde que les degrés authentique et bon', () => {
    expect(['Authentique', 'Bon', 'Authentique dans toutes ses variantes', 'Bon par ses autres voies'].every(degreAdmis)).toBe(true)
    expect(['Faible', 'Très faible', 'Inventé', 'Bonne chaîne mais faible', ''].some(degreAdmis)).toBe(false)
  })
})

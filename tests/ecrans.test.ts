import { createElement, type ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { JOURS } from '../contenu/jours.ts'
import { etatInitial, type Etat } from '../src/coeur/etat.ts'
import { Aujourdhui } from '../src/ecrans/Aujourdhui.tsx'
import { Seance } from '../src/ecrans/Seance.tsx'
import { FournirAppli } from '../src/ui/app.tsx'

/* Les scènes 3D écoutent la fenêtre dès leur import. */
vi.hoisted(() => { vi.stubGlobal('addEventListener', () => {}) })

/* Premier rendu d'un écran, sans navigateur : ce qui s'affiche pour un état et une date donnés. */
const rendre = (ecran: ReactElement, etat: Partial<Etat>, auj: string) =>
  renderToStaticMarkup(createElement(FournirAppli, { value: { etat: { ...etatInitial(), ...etat }, auj, sombre: false, changer: async () => true, poser: () => {}, dire: () => {} } }, ecran))
    .replace(/&#x27;/g, "'")
const accueil = (etat: Partial<Etat>, auj: string) => rendre(createElement(Aujourdhui), etat, auj)
const faits = (n: number, courte = false) => Object.fromEntries(Array.from({ length: n }, (_, i) => [i + 1, { fait: `2027-01-0${i + 1}`, courte, contenu: 1 }]))

describe('accueil après une absence', () => {
  const jours = faits(2)
  it('à 6 jours, rien de particulier', () => {
    const h = accueil({ jours }, '2027-01-08')
    expect(h).toContain(`Jour 3. ${JOURS[2]!.resume}`)
    expect(h).not.toContain('Content de te revoir')
    expect(h).not.toContain('Reprendre en douceur')
  })
  it('à 7 jours, accueille et propose de relire la dernière journée', () => {
    const h = accueil({ jours }, '2027-01-09')
    expect(h).toContain("Content de te revoir. Rien n'est perdu : tu en es au jour 3.")
    expect(h).toContain('Relire le jour 2, sans rien rattraper')
  })
  it('avant la première séance, aucune absence n’est comptée', () => expect(accueil({}, '2027-03-01')).not.toContain('Content de te revoir'))
})

describe('proposition de sauvegarde', () => {
  const titre = 'Garder une copie de ta progression'
  it('apparaît à la septième séance sans copie, pas à la sixième', () => {
    expect(accueil({ jours: faits(6) }, '2027-01-06')).not.toContain(titre)
    expect(accueil({ jours: faits(7) }, '2027-01-07')).toContain(titre)
  })
  it('disparaît une fois la copie faite', () => expect(accueil({ jours: faits(7), seancesSauvees: 7 }, '2027-01-07')).not.toContain(titre))
})

describe('révisions proposées à l’accueil', () => {
  const r = (prochaine: string) => ({ palier: 0, prochaine })
  it('les deux plus anciennes seulement, la plus ancienne d’abord', () => {
    const h = accueil({ revisions: { 1: r('2027-01-03'), 112: r('2027-01-01'), 113: r('2027-01-02') } }, '2027-01-03')
    expect([...h.matchAll(/Réviser ([^<]+)</g)].map((m) => m[1])).toEqual(['Al-Ikhlas', 'Al-Falaq'])
  })
  it('rien avant l’échéance, et une sourate inconnue est ignorée', () => {
    expect(accueil({ revisions: { 112: r('2027-01-04'), 999: r('2027-01-01') } }, '2027-01-03')).not.toContain('Réviser')
  })
})

describe('fin des sept jours', () => {
  it('le dit dès la septième séance, et renvoie aux journées', () => {
    const h = accueil({ jours: faits(7) }, '2027-01-07')
    expect(h).toContain('Les sept premières lumières')
    expect(h).toContain('Retrouver tes journées')
    expect(h).not.toContain('10 minutes')
  })
  it('un mois plus tard, ni retard ni proposition de reprise', () => {
    const h = accueil({ jours: faits(7) }, '2027-02-20')
    expect(h).toContain("L'essai est terminé")
    expect(h).not.toContain('Reprendre en douceur')
  })
})

describe('journée corrigée depuis la lecture', () => {
  const mention = 'Cette journée a été corrigée depuis ta lecture.'
  const version = JOURS[0]!.version
  afterEach(() => { JOURS[0]!.version = version })
  const relire = () => rendre(createElement(Seance, { n: 1, courte: false, surFin: () => {} }), { jours: faits(1) }, '2027-01-05')
  it('ne dit rien si le contenu n’a pas changé', () => expect(relire()).not.toContain(mention))
  it('le signale quand la version a augmenté', () => {
    JOURS[0]!.version = version + 1
    expect(relire()).toContain(mention)
  })
})

describe('jour 7 : la Kaaba reste dans la séance avec ses propres textes', () => {
  const h = () => rendre(createElement(Seance, { n: 7, courte: false, surFin: () => {} }), { jours: faits(6) }, '2027-01-07')
  it('montre sa scène, son dessin de secours et sa note, sans rien de Médine', () => {
    expect(h()).toContain('aria-label="La Kaaba en trois dimensions')
    expect(h()).toContain("La 3D se prépare. Évocation, pas un relevé exact. Les broderies n'imitent aucune écriture.")
    expect(h()).toContain('class="dessin"')
    expect(h()).not.toContain('Médine, en trois dimensions')
    expect(h()).not.toContain('Approcher')
  })
})

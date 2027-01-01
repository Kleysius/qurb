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
const faits = (n: number, courte = false) => Object.fromEntries(Array.from({ length: n }, (_, i) => [i + 1, { fait: `2027-01-${String(i + 1).padStart(2, '0')}`, courte, contenu: 1 }]))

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

describe('fin du contenu', () => {
  const n = JOURS.length
  it('le dit dès la dernière séance, et renvoie aux journées', () => {
    const h = accueil({ jours: faits(n) }, `2027-01-${n}`)
    expect(h).toContain(`Les ${n} premières lumières`)
    expect(h).toContain('Retrouver tes journées')
    expect(h).not.toContain('10 minutes')
  })
  it('un mois plus tard, ni retard ni proposition de reprise', () => {
    const h = accueil({ jours: faits(n) }, '2027-02-20')
    expect(h).toContain('Tu es à jour.')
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

describe('le rappel au début d’une séance', () => {
  const ouvrir = (etat: Partial<Etat>, n = 8, courte = false) => rendre(createElement(Seance, { n, courte, surFin: () => {} }), etat, '2027-01-08')
  const q = JOURS[0]!.questions[0].q
  it('redemande la plus ancienne journée avant la leçon, sans compter les autres', () => {
    const h = ouvrir({ jours: faits(7) })
    expect(h).toContain(`Te souviens-tu ? Jour 1, Coran 2:186`)
    expect(h.replace(/\u00A0/g, ' ').replace(/\u2060/g, '')).toContain(q)
    expect(h).not.toContain('class="par"')
  })
  it.each([
    ['la séance reprend', { jours: faits(7), enCours: { jour: 8, etape: 0, debut: '2027-01-08' } }, 8, false],
    ['rien n’est dû', { jours: Object.fromEntries(Object.entries(faits(7)).map(([k, j]) => [k, { ...j, fait: '2027-01-08' }])) }, 8, false],
    ['la première semaine n’est pas finie', { jours: faits(6) }, 7, false],
    ['on relit une journée', { jours: faits(7) }, 7, false],
    ['on complète une journée courte', { jours: { ...faits(6), 7: { fait: '2027-01-07', courte: true, contenu: 1 } } }, 7, false],
    ['on prend la version courte', { jours: faits(7) }, 8, true],
    ['c’est une halte, qui révise déjà', { jours: faits(13) }, 14, false],
  ] as const)('ne demande rien si %s', (_cas, etat, n, courte) => expect(ouvrir(etat as Partial<Etat>, n, courte)).not.toContain('Te souviens-tu ? Jour'))
})

describe('les questions de la deuxième semaine, dès le premier affichage', () => {
  const lisible = (h: string) => h.replace(/\u00A0/g, ' ').replace(/\u2060/g, '')
  const ouvrir = (n: number, etat: Partial<Etat>) => lisible(rendre(createElement(Seance, { n, courte: false, surFin: () => {} }), etat, '2027-01-20'))
  const pratique = (n: number, plus: Partial<Etat> = {}) => ouvrir(n, { jours: faits(n - 1), enCours: { jour: n, etape: 2, debut: '2027-01-20' }, ...plus })
  it('au deuxième rappel, c’est l’autre question du jour', () => {
    const h = ouvrir(8, { jours: faits(7), rappels: { 1: { palier: 1, prochaine: '2027-01-02' } } })
    expect(h).toContain(`<h1>${JOURS[0]!.questions[1].q}</h1>`)
  })
  it.each([0, 1, 2])('au palier %i, les réponses ne reprennent pas l’ordre de la leçon', (palier) => {
    const h = ouvrir(8, { jours: faits(7), rappels: { 1: { palier, prochaine: '2027-01-02' } } }), { choix } = JOURS[0]!.questions[palier % 2]!
    const place = (c: string) => h.indexOf(`>${c}</button>`)
    for (const c of choix) expect(place(c)).toBeGreaterThan(0)
    expect([...choix].sort((a, b) => place(a) - place(b))).not.toEqual(choix)
  })
  it('la halte commence au jour 8, sur la question de son palier', () => {
    expect(pratique(14)).toContain(`<h1>${JOURS[7]!.questions[0].q}</h1>`)
    const h = pratique(14, { rappels: { 8: { palier: 1, prochaine: '2027-02-01' } } })
    expect(h).toContain('Ta semaine, 1 sur 6. Jour 8')
    expect(h).toContain(`<h1>${JOURS[7]!.questions[1].q}</h1>`)
  })
  it('le jour 10 pose ses situations avant les deux questions', () => {
    const h = pratique(10), p = JOURS[9]!.pratique
    expect(h).toContain('Situation 1 sur 4')
    expect(h).toContain(p.type === 'situations' ? `<h1>${p.questions[0]!.q}</h1>` : 'pas de situations')
  })
  it.each([8, 9, 10, 11, 12, 13, 14])('le jour %i s’affiche à chacune de ses étapes', (n) => {
    for (let etape = 0; etape < 5; etape++) expect(ouvrir(n, { jours: faits(n - 1), enCours: { jour: n, etape, debut: '2027-01-20' } })).toContain(`aria-label="Séance du jour ${n}"`)
  })
})

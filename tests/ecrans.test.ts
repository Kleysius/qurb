import { createElement, type ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LECONS } from '../contenu/lecons.ts'
import { RUBRIQUES } from '../contenu/rubriques.ts'
import { SOURATES } from '../contenu/sourates.ts'
import { etatInitial, type Etat } from '../src/coeur/etat.ts'
import { Accueil } from '../src/ecrans/Accueil.tsx'
import { Apprendre } from '../src/ecrans/Apprendre.tsx'
import { Coran } from '../src/ecrans/Coran.tsx'
import { Moi } from '../src/ecrans/Moi.tsx'
import { Priere } from '../src/ecrans/Priere.tsx'
import { Seance } from '../src/ecrans/Seance.tsx'
import { FournirAppli } from '../src/ui/app.tsx'

/* Les scènes 3D écoutent la fenêtre dès leur import. */
vi.hoisted(() => { vi.stubGlobal('addEventListener', () => {}) })

/* Premier rendu d'un écran, sans navigateur : ce qui s'affiche pour un état et une date donnés. */
const rendre = (ecran: ReactElement, etat: Partial<Etat>, auj: string) =>
  renderToStaticMarkup(createElement(FournirAppli, { value: { etat: { ...etatInitial(), ...etat }, auj, sombre: false, changer: async () => true, poser: () => {}, dire: () => {}, retour: '' } }, ecran))
    .replace(/&#x27;/g, "'").replace(/\u00A0/g, ' ').replace(/\u2060/g, '')
const accueil = (etat: Partial<Etat>, auj = '2027-01-20') => rendre(createElement(Accueil), etat, auj)
const ouvrir = (n: number, etat: Partial<Etat> = {}, auj = '2027-01-20') => rendre(createElement(Seance, { n, surFin: () => {} }), etat, auj)
const apprendre = (id?: string, etat: Partial<Etat> = {}) => rendre(createElement(Apprendre, { id, marche: false }), etat, '2027-01-20')
const moi = (etat: Partial<Etat> = {}) => rendre(createElement(Moi), etat, '2027-01-20')
const lignes = (h: string) => [...h.matchAll(/<button class="row">(?:<span class="allumee">.*?<span class="lu">Terminée : <\/span><\/span>)?<span><b>([^<]+)<\/b>.*?<span class="go">([^<]+)</g)].map((m) => [m[1], m[2]])
const faits = (n: number) => Object.fromEntries(Array.from({ length: n }, (_, i) => [i + 1, { fait: `2027-01-${String(i + 1).padStart(2, '0')}`, contenu: 1 }]))
const enCours = (n: number, etape: number, fautes?: number[]) => ({ [n]: { etape, vu: '2027-01-20', ...(fautes && { fautes }) } })
const titre = (n: number) => LECONS[n - 1]!.titre

describe('accueil', () => {
  it('propose la première leçon, puis la suivante le jour même', () => {
    expect(accueil({})).toContain(`<h1>${titre(1)}</h1>`)
    expect(accueil({ lecons: faits(1) }, '2027-01-01')).toContain(`<h1>${titre(2)}</h1>`)
  })
  it('propose d’abord ce qui est commencé', () => {
    const h = accueil({ enCours: enCours(9, 2) })
    expect(h).toContain(`<h1>${titre(9)}</h1>`)
    expect(h).toContain('Reprendre où tu en étais')
  })
  it('une seule leçon, avec sa rubrique ; les autres sont dans Apprendre', () => {
    const h = accueil({ lecons: faits(2), enCours: enCours(9, 3) })
    expect(LECONS.filter((l) => h.includes(l.titre)).map((l) => l.n)).toEqual([9])
    expect(h).toContain('<p class="ou">La prière</p>')
    expect(h).toContain('<a class="lien clair" href="#/apprendre">Choisir une autre leçon</a>')
    expect(h).not.toContain('Si tu as encore un moment')
  })
  it('une rubrique finie, la suivante dans l’ordre conseillé', () => {
    const lecons = { ...faits(2), 7: { fait: '2027-01-07', contenu: 1 } }
    expect(accueil({ lecons: faits(2), derniere: 2 })).toContain(`<h1>${titre(7)}</h1>`)
    expect(accueil({ lecons, derniere: 7 })).toContain(`<h1>${titre(5)}</h1>`)
  })
  it('ne compte ni les jours ni les absences', () => expect(accueil({ lecons: faits(3) }, '2028-06-01')).not.toMatch(/Jour \d|te revoir|retard|en douceur|demain/i))
  it('tout terminé, rien n’est réclamé', () => {
    const h = accueil({ lecons: faits(LECONS.length) })
    expect(h).toContain('Tu as tout lu')
    expect(h).toContain('Relire une leçon')
    expect(h).not.toContain('10 minutes')
  })
})

describe('apprendre', () => {
  it('la galerie mène à chaque rubrique et aux deux lieux, sans rien compter', () => {
    const h = apprendre(undefined, { lecons: faits(6) })
    for (const r of RUBRIQUES) expect(h).toContain(`href="#/${r.vers}"`)
    expect(h).toContain('<b>La Kaaba</b>'); expect(h).toContain('<b>Médine</b>')
    expect(h.replace(/<[^>]+>/g, ' ')).not.toMatch(/\d|%/)
  })
  it('une rubrique dit quoi ouvrir, reprendre ou relire, et montre ce qui est terminé', () => {
    const h = apprendre('bases', { lecons: faits(1), enCours: enCours(7, 2) })
    expect(lignes(h)).toEqual([[titre(1), 'Relire'], [titre(2), 'Ouvrir'], [titre(7), 'Reprendre']])
    expect(h.match(/class="allumee"/g)).toHaveLength(1)
  })
  it('une adresse inconnue montre la galerie', () => expect(apprendre('zzz')).toContain('<h1>Apprendre</h1>'))
  it('chaque leçon est à un seul endroit de la bibliothèque', () => {
    const pages = [apprendre(), apprendre('bases'), apprendre('coeur'), ...(['priere', 'priere/lecons', 'priere/ablutions'] as const).map((page) => rendre(createElement(Priere, { page, marche: false }), {}, '2027-01-20')), ...SOURATES.map(({ n }) => rendre(createElement(Coran, { n, memoire: false }), {}, '2027-01-20'))]
    const vues = pages.flatMap(lignes).map(([t]) => t)
    expect(vues.sort()).toEqual(LECONS.map((l) => l.titre).sort())
  })
})

describe('moi', () => {
  it('les favoris, le dernier gardé d’abord ; un genre inconnu n’est pas montré', () => {
    expect(lignes(moi({ favoris: ['lecon:5', 'verset:2:186', 'lecon:14', 'lecon:99'] }))).toEqual([[titre(14), 'Ouvrir'], [titre(5), 'Ouvrir']])
    expect(moi()).toContain('touche le signet')
  })
  it('les leçons terminées se relisent, sans total', () => {
    const h = moi({ lecons: faits(3) })
    expect(lignes(h).map(([t]) => t)).toEqual([1, 2, 3].map(titre))
    expect(h).toContain('<h1>Tes lumières</h1>')
    expect(h).not.toMatch(/\d+ (lumière|leçon|sur)/)
  })
})

describe('le signet d’une leçon', () => {
  it.each([[['lecon:5'], 'true'], [['lecon:15'], 'false'], [undefined, 'false']] as const)('favoris %j : %s', (favoris, presse) => {
    expect(ouvrir(5, { favoris: favoris && [...favoris] })).toMatch(new RegExp(`aria-pressed="${presse}"[^>]*aria-label="Garder dans tes favoris"|aria-label="Garder dans tes favoris"[^>]*aria-pressed="${presse}"`))
  })
})

describe('proposition de sauvegarde', () => {
  const copie = 'Garder une copie de ta progression'
  it('apparaît à la septième leçon sans copie, pas à la sixième', () => {
    expect(accueil({ lecons: faits(6) })).not.toContain(copie)
    expect(accueil({ lecons: faits(7) })).toContain(copie)
  })
  it('disparaît une fois la copie faite', () => expect(accueil({ lecons: faits(7), seancesSauvees: 7 })).not.toContain(copie))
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

describe('leçon corrigée depuis la lecture', () => {
  const mention = 'Cette leçon a été corrigée ou complétée depuis ta lecture.'
  const version = LECONS[0]!.version
  afterEach(() => { LECONS[0]!.version = version })
  it('ne dit rien si le contenu n’a pas changé', () => expect(ouvrir(1, { lecons: faits(1) })).not.toContain(mention))
  it('le signale quand la version a augmenté', () => {
    LECONS[0]!.version = version + 1
    expect(ouvrir(1, { lecons: faits(1) })).toContain(mention)
  })
})

describe('« Cinq piliers » : la Kaaba reste dans la leçon avec ses propres textes', () => {
  it('montre sa scène, son dessin de secours et sa note, sans rien de Médine', () => {
    const h = ouvrir(7)
    expect(h).toContain('aria-label="La Kaaba en trois dimensions')
    expect(h).toContain("La 3D se prépare. Évocation, pas un relevé exact. Les broderies n'imitent aucune écriture.")
    expect(h).toContain('class="dessin"')
    expect(h).not.toContain('Médine, en trois dimensions')
    expect(h).not.toContain('Approcher')
  })
})

describe('la question de révision', () => {
  it('redemande la plus ancienne leçon faite, et peut se passer', () => {
    const h = ouvrir(8, { lecons: faits(7) })
    expect(h).toContain('Te souviens-tu ? Coran 2:186<')
    /* Son titre est aussi la bonne réponse. */
    expect(h).not.toContain(titre(1))
    expect(h).toContain(LECONS[0]!.questions[0].q)
    expect(h).toContain('Passer cette question')
    expect(h).not.toMatch(/<button class="btn line" disabled/)
    expect(h).not.toContain('class="par"')
  })
  it('porte sur ce qu’il a fait, même dans le désordre', () => {
    const lecons = Object.fromEntries([14, 13, 12, 11, 10, 9, 8].map((n, i) => [n, { fait: `2027-01-0${i + 1}`, contenu: 1 }]))
    expect(ouvrir(1, { lecons })).toContain('Te souviens-tu ? Coran 87:14-15<')
  })
  it.each([
    ['la leçon reprend', { lecons: faits(7), enCours: enCours(8, 1) }, 8],
    ['rien n’est dû', { lecons: Object.fromEntries(Object.entries(faits(7)).map(([k, l]) => [k, { ...l, fait: '2027-01-20' }])) }, 8],
    ['une question a déjà été posée dans la journée', { lecons: faits(7), rappelLe: '2027-01-20' }, 8],
    ['moins de sept leçons sont faites', { lecons: faits(6) }, 12],
    ['on relit une leçon', { lecons: faits(7) }, 7],
    ['on complète une ancienne version courte', { lecons: { ...faits(8), 7: { fait: '2027-01-07', contenu: 1, courte: true } } }, 7],
  ] as const)('ne demande rien si %s', (_cas, etat, n) => expect(ouvrir(n, etat as Partial<Etat>)).not.toContain('Te souviens-tu ?'))
  it('au deuxième rappel, c’est l’autre question de la leçon', () => {
    expect(ouvrir(8, { lecons: faits(7), rappels: { 1: { palier: 1, prochaine: '2027-01-02' } } })).toContain(`<h1>${LECONS[0]!.questions[1].q}</h1>`)
  })
  it.each([0, 1, 2])('au palier %i, les réponses ne reprennent pas l’ordre de la leçon', (palier) => {
    const h = ouvrir(8, { lecons: faits(7), rappels: { 1: { palier, prochaine: '2027-01-02' } } }), { choix } = LECONS[0]!.questions[palier % 2]!
    const place = (c: string) => h.indexOf(`>${c}</button>`)
    for (const c of choix) expect(place(c)).toBeGreaterThan(0)
    expect([...choix].sort((a, b) => place(a) - place(b))).not.toEqual(choix)
  })
})

describe('une leçon, dès le premier affichage', () => {
  it.each(LECONS.map((l) => l.n))('la leçon %i s’ouvre seule, et à chacune de ses étapes', (n) => {
    expect(ouvrir(n)).toContain('class="par"')
    for (let etape = 1; etape <= 5; etape++) expect(ouvrir(n, { enCours: enCours(n, etape) })).toContain(`aria-label="Leçon : ${titre(n)}"`)
  })
  it('« Quand recommencer » pose ses situations avant les deux questions', () => {
    const h = ouvrir(10, { enCours: enCours(10, 2) }), p = LECONS[9]!.pratique
    expect(h).toContain('Situation 1 sur 4')
    expect(h).toContain(p.type === 'situations' ? `<h1>${p.questions[0]!.q}</h1>` : 'pas de situations')
  })
  it('« Purifier aussi l’intérieur » propose un moment au calme, sans rien demander d’avant', () => {
    const h = ouvrir(14, { enCours: enCours(14, 2) })
    expect(h).toContain('1 sur 3')
    expect(h).toContain('Purifier</h2>')
  })
  it.each([[6, 4], [13, 9]])('la pratique de la leçon %i renvoie à la %i, tant qu’elle n’est pas faite', (n, avant) => {
    const lien = `Avant, si besoin : <button class="lien">${titre(avant)}</button>`
    expect(ouvrir(n, { enCours: enCours(n, 2) })).toContain(lien)
    expect(ouvrir(n, { enCours: enCours(n, 2), lecons: { [avant]: { fait: '2027-01-02', contenu: 1 } } })).not.toContain('si besoin')
  })
  it('fermée pendant la reprise, elle rouvre sur la question manquée', () => {
    const h = ouvrir(1, { enCours: enCours(1, 5, [1, 0]) })
    expect(h).toContain('Encore une fois, pour la retenir. 1 sur 2')
    expect(h).toContain(LECONS[0]!.questions[1].q)
  })
  it('une question manquée qui n’existe plus ne bloque rien', () => {
    const h = ouvrir(1, { enCours: enCours(1, 5, [9]) })
    expect(h).toContain(LECONS[0]!.questions[1].q)
    expect(h).not.toContain('Encore une fois')
  })
})

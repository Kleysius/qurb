import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'

/** États et fichiers écrits par la version d'avant, quand une leçon valait une journée. */
const V1: Record<'enCours' | 'courte' | 'complet', { jours: Record<string, { fait: string; courte: boolean }> }> & { fichierProtege: string } = JSON.parse(readFileSync(new URL('../tests/etats-v1.json', import.meta.url), 'utf8'))

/** États et fichier écrits par la version en ligne avant les favoris. */
const V2: { enRoute: { lecons: Record<string, unknown> }; complet: { lecons: Record<string, unknown> }; fichier: unknown } = JSON.parse(readFileSync(new URL('../tests/etats-v2.json', import.meta.url), 'utf8'))

const suite = (p: Page) => p.locator('.foot .btn')
/** Au rythme d'un doigt : un appui moins de 300 ms après l'arrivée d'un écran est ignoré. */
const continuer = async (p: Page, options?: { timeout: number }) => { await suite(p).waitFor(options); await p.waitForTimeout(450); await suite(p).click(options) }
/** Les boutons de la fin suivent la même règle. */
const quitter = async (p: Page, nom: string) => { const b = p.locator('.fin').getByRole('button', { name: nom, exact: true }); await b.waitFor(); await p.waitForTimeout(450); await b.click() }
const TOUS = Array.from({ length: 14 }, (_, i) => i + 1)
/** Répond à une question ou montre l'ordre, quand l'écran l'attend pour continuer. */
const debloquer = async (p: Page) => { if (await suite(p).isDisabled()) await p.locator('.opts:not(.ranger) button').first().or(p.getByRole('button', { name: "Voir l'ordre" })).first().click() }
/** Une pratique demande jusqu'à douze appuis, et une machine sans carte graphique calcule la 3D lentement : le délai est large.
 *  Passe à l'étape suivante : pendant la pratique de la prière, le même bouton fait d'abord défiler les positions. */
const etapeSuivante = async (p: Page) => { const n = await p.locator('.bar .n').textContent(); await expect(async () => { await debloquer(p); await continuer(p, { timeout: 2000 }); expect(await p.locator('.bar .n').textContent()).not.toBe(n) }).toPass({ intervals: [50], timeout: 45_000 }) }
const entrer = async (p: Page) => {
  await p.goto('')
  await p.getByRole('button', { name: 'Commencer' }).click()
  await p.getByRole('button', { name: 'Continuer' }).click()
  await p.getByRole('button', { name: /entrer/ }).click()
  await expect(p.getByRole('heading', { name: 'Il est tout proche' })).toBeVisible()
}
const faireLecon1 = async (p: Page) => {
  await p.getByRole('button', { name: /10 minutes|Reprendre/ }).click()
  while (!/Question/.test((await p.locator('.bar .n').textContent())!)) await continuer(p)
  await expect(suite(p)).toBeDisabled()
  await p.getByRole('button', { name: 'Juge' }).click()
  await expect(p.getByText('Pas tout à fait.')).toBeVisible()
  await continuer(p)
  await p.getByRole('button', { name: /Ni l/ }).click()
  await expect(p.getByText('Exact.')).toBeVisible()
  await continuer(p)
  /* La question manquée revient une fois, les réponses dans un autre ordre. */
  await expect(p.locator('.bar .n')).toHaveText('À revoir')
  await p.getByRole('button', { name: 'Tout proche', exact: true }).click()
  await continuer(p)
  await expect(p.getByRole('heading', { name: 'Une lumière de plus' })).toBeVisible()
  await quitter(p, "M'arrêter là")
}
const garde = (lecons: number[], plus: object = {}) => ({ version: 2, lecons: Object.fromEntries(lecons.map((n) => [n, { fait: `2026-12-${10 + n}`, contenu: 1 }])), enCours: {}, prieres: {}, revisions: {}, rappels: {}, reglages: { theme: 'auto', recitateur: 'husary' }, accueilVu: true, seancesSauvees: 0, ...plus })
/** Écrit directement l'état gardé par l'application. */
const ecrire = (p: Page, etat: unknown) => p.evaluate((e) => new Promise<void>((ok, ko) => {
  const r = indexedDB.open('qurb', 1)
  r.onerror = ko
  r.onsuccess = () => { const t = r.result.transaction('qurb', 'readwrite'); t.objectStore('qurb').put(e, 'etat'); t.oncomplete = () => { r.result.close(); ok() } }
}), etat)
const lire = (p: Page) => p.evaluate(() => new Promise<unknown>((ok) => {
  const r = indexedDB.open('qurb', 1)
  r.onsuccess = () => { const g = r.result.transaction('qurb').objectStore('qurb').get('etat'); g.onsuccess = () => { r.result.close(); ok(g.result) } }
}))

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date('2027-01-04T10:00:00+01:00') })
  await page.emulateMedia({ reducedMotion: 'reduce' })
})

test('première ouverture, une leçon entière, puis la suivante le jour même', async ({ page }) => {
  const erreurs: string[] = [], dehors: string[] = []
  page.on('pageerror', (e) => erreurs.push(e.message))
  page.on('request', (r) => { if (!/^(http:\/\/localhost:4199|data:|blob:)/.test(r.url())) dehors.push(r.url()) })
  await entrer(page)
  await faireLecon1(page)
  await expect(page.getByRole('heading', { name: "L'intention d'abord" })).toBeVisible()
  await expect(page.getByRole('button', { name: /10 minutes/ })).toBeVisible()
  await page.getByRole('link', { name: 'Moi' }).click()
  await expect(page.getByRole('button', { name: /^Il est tout proche.*Relire$/ })).toBeVisible()
  expect(erreurs).toEqual([])
  expect(dehors).toEqual([])
})

test('fermée en pleine leçon, elle reprend à la même étape', async ({ page }) => {
  await entrer(page)
  await page.getByRole('button', { name: /10 minutes/ }).click()
  await continuer(page); await continuer(page)
  await expect(page.locator('.bar .n')).toHaveText('Pratique')
  await expect.poll(async () => ((await lire(page)) as { enCours: Record<number, { etape: number }> }).enCours[1]?.etape).toBe(2)
  await page.goto('about:blank'); await page.goto('')
  await page.getByRole('button', { name: /Reprendre où/ }).click()
  await expect(page.locator('.bar .n')).toHaveText('Pratique')
})

test('le bouton retour ferme la leçon, sans quitter l’application', async ({ page }) => {
  await entrer(page)
  await page.getByRole('button', { name: /10 minutes/ }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByRole('button', { name: /10 minutes/ })).toBeVisible()
})

test('chaque leçon s’ouvre, même la dernière ; une adresse inconnue ramène à l’accueil', async ({ page }) => {
  await entrer(page)
  await page.getByRole('link', { name: 'Choisir une autre leçon' }).click()
  await expect(page.getByRole('heading', { name: 'Apprendre' })).toBeFocused()
  await page.getByRole('link', { name: 'Le cœur' }).click()
  await expect(page.getByRole('heading', { name: 'Le cœur' })).toBeFocused()
  await page.getByRole('button', { name: /^Purifier aussi/ }).click()
  await expect(page.getByRole('dialog', { name: /Purifier aussi/ })).toBeVisible()
  await expect(page.locator('.bar .n')).toHaveText('Leçon')
  await page.goto('#/seance/99')
  await expect(page.getByRole('button', { name: /10 minutes/ })).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('deux leçons en cours : chacune reprend où elle en était', async ({ page }) => {
  await entrer(page)
  const etapes = async () => Object.fromEntries(Object.entries((await lire(page) as { enCours: Record<string, { etape: number }> }).enCours).map(([n, c]) => [n, c.etape]))
  await page.goto('#/seance/9')
  await continuer(page); await continuer(page)
  await expect(page.locator('.bar .n')).toHaveText('Pratique')
  await page.getByRole('button', { name: 'Fermer la leçon' }).click()
  await page.goto('#/seance/3')
  await continuer(page)
  await expect(page.locator('.bar .n')).toHaveText('Texte')
  await expect.poll(etapes).toEqual({ 3: 1, 9: 2 })
  await page.reload()
  await page.getByRole('button', { name: 'Fermer la leçon' }).click()
  /* L'accueil propose la dernière ouverte ; l'autre attend dans sa rubrique. */
  await expect(page.getByRole('heading', { name: 'Ce que tu récites déjà' })).toBeVisible()
  await page.goto('#/priere/lecons')
  await page.getByRole('button', { name: /^Regarde comment il faisait.*Reprendre/ }).click()
  await expect(page.locator('.bar .n')).toHaveText('Pratique')
  await page.getByRole('button', { name: 'Fermer la leçon' }).click()
  await expect(page.getByRole('heading', { name: 'La prière', exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Accueil' }).click()
  await page.getByRole('button', { name: /Reprendre où/ }).click()
  await expect(page.locator('.bar .n')).toHaveText('Texte')
})

test('à la fin, la suivante s’enchaîne, et le retour ramène à l’accueil', async ({ page }) => {
  await entrer(page)
  await page.goto('#/seance/1')
  await auBout(page)
  const fin = page.getByRole('dialog', { name: 'Leçon terminée' })
  await expect(fin).toContainText("Ensuite, si tu veuxL'intention d'abord")
  await expect(page.locator('.app')).toHaveClass(/cine longue/)
  await quitter(page, 'Continuer')
  await expect(page.getByRole('dialog', { name: "Leçon : L'intention d'abord" })).toBeVisible()
  await expect(page.locator('.bar .n')).toHaveText('Leçon')
  await expect(page.locator('.app')).not.toHaveClass(/cine/)
  await auBout(page)
  /* Deuxième leçon de la journée : la fin est brève. */
  await expect(page.locator('.app')).toHaveClass(/cine breve/)
  await quitter(page, "M'arrêter là")
  await expect(page.getByRole('heading', { name: 'Cinq piliers' })).toBeVisible()
  expect(Object.keys((await lire(page) as { lecons: object }).lecons)).toEqual(['1', '2'])
})

test('une question manquée revient, même si la leçon a été fermée avant la fin', async ({ page }) => {
  await entrer(page)
  await ecrire(page, garde([], { enCours: { 1: { etape: 3, vu: '2027-01-04' } } }))
  await page.reload()
  await page.getByRole('button', { name: /Reprendre où/ }).click()
  await page.getByRole('button', { name: 'Juge' }).click()
  await continuer(page)
  await expect(page.locator('.bar .n')).toHaveText('Question 2')
  await expect.poll(async () => (await lire(page) as { enCours: object }).enCours).toEqual({ 1: { etape: 4, vu: '2027-01-04', fautes: [0] } })
  await page.goto('about:blank'); await page.goto('')
  await page.getByRole('button', { name: /Reprendre où/ }).click()
  await page.getByRole('button', { name: /Ni l/ }).click()
  await continuer(page)
  await expect(page.locator('.bar .n')).toHaveText('À revoir')
  /* Et la reprise elle-même se reprend. */
  await expect.poll(async () => (await lire(page) as { enCours: Record<number, { etape: number }> }).enCours[1]?.etape).toBe(5)
  await page.goto('about:blank'); await page.goto('')
  await page.getByRole('button', { name: /Reprendre où/ }).click()
  await expect(page.locator('.bar .n')).toHaveText('À revoir')
  await page.getByRole('button', { name: 'Tout proche', exact: true }).click()
  await continuer(page)
  await expect(page.getByRole('heading', { name: 'Une lumière de plus' })).toBeVisible()
  expect((await gardeDe(page)).enCours).toEqual({})
  expect(await lire(page)).toMatchObject({ lecons: { 1: { fait: '2027-01-04' } } })
})

for (const nom of ['enCours', 'courte', 'complet'] as const) test(`les données de la version d’avant s’ouvrent : ${nom}`, async ({ page }) => {
  await entrer(page)
  const avant = V1[nom]
  await ecrire(page, avant)
  await page.reload()
  await expect(page.locator('.hero h1')).toHaveText({ enCours: "L'intention d'abord", courte: "L'intention d'abord", complet: 'Tu as tout lu' }[nom])
  if (nom === 'enCours') { await page.getByRole('button', { name: /Reprendre où/ }).click(); await expect(page.locator('.bar .n')).toHaveText('Question 1'); await page.getByRole('button', { name: 'Fermer la leçon' }).click() }
  await page.locator('.pray5 button').first().click()
  await expect(page.locator('.pray5 button').first()).toHaveAttribute('aria-pressed', 'true')
  const lu = await lire(page) as { version: number; lecons: Record<string, { fait: string }> }
  expect(lu.version).toBe(2)
  expect(Object.entries(lu.lecons).map(([n, l]) => [n, l.fait])).toEqual(Object.entries(avant.jours).map(([n, j]) => [n, j.fait]))
  await page.getByRole('link', { name: 'Moi' }).click()
  const n = Object.keys(avant.jours).length
  const courtes = Object.values(avant.jours).filter((j) => j.courte).length
  await expect(page.getByRole('button', { name: /Compléter$/ })).toHaveCount(courtes)
  await expect(page.getByRole('button', { name: /Relire$/ })).toHaveCount(n - courtes)
})

test('une sauvegarde de la version d’avant se restaure', async ({ page }) => {
  await entrer(page)
  await page.getByRole('link', { name: 'Moi' }).click()
  await page.locator('input[type=file]').setInputFiles({ name: 'qurb.json', mimeType: 'application/json', buffer: Buffer.from(V1.fichierProtege) })
  await page.getByLabel(/Mot de passe/).fill('essai'); await page.getByRole('button', { name: 'Ouvrir' }).click()
  await expect(page.getByText('Cette sauvegarde contient 14 leçons terminées.')).toBeVisible()
  await page.getByRole('button', { name: 'Remplacer ma progression' }).click()
  await expect(page.getByRole('button', { name: /(Relire|Compléter)$/ })).toHaveCount(14)
})

test('une ancienne version courte se complète, sans annoncer une lumière de plus', async ({ page }) => {
  await entrer(page)
  await ecrire(page, V1.courte)
  await page.reload()
  await page.goto('#/seance/1')
  await continuer(page)
  await expect.poll(async () => (await lire(page) as { enCours: Record<number, { etape: number }> }).enCours[1]?.etape).toBe(1)
  await auBout(page)
  await expect(page.getByRole('heading', { name: 'Complète, maintenant' })).toBeVisible()
  expect((await gardeDe(page)).enCours).toEqual({})
  expect(await lire(page)).toMatchObject({ lecons: { 1: { fait: '2027-01-02', contenu: 1 } } })
})

test('sauvegarde protégée, puis restauration sur un autre appareil', async ({ page, browser }, info) => {
  await page.addInitScript(() => { Object.defineProperty(Navigator.prototype, 'canShare', { value: undefined, configurable: true }) })
  await entrer(page)
  await faireLecon1(page)
  await page.getByRole('link', { name: 'Moi' }).click()
  await page.getByRole('button', { name: /^Sauvegarder/ }).click()
  await page.getByLabel(/Mot de passe/).fill('étoile du matin')
  const [fichier] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Créer le fichier' }).click()])
  const chemin = info.outputPath('qurb.json')
  await fichier.saveAs(chemin)
  await page.goto('about:blank')
  const autre = await (await browser.newContext({ ...info.project.use, baseURL: info.project.use.baseURL })).newPage()
  await autre.emulateMedia({ reducedMotion: 'reduce' })
  await entrer(autre)
  await autre.getByRole('link', { name: 'Moi' }).click()
  await autre.locator('input[type=file]').setInputFiles(chemin)
  await autre.getByLabel(/Mot de passe/).fill('faux'); await autre.getByRole('button', { name: 'Ouvrir' }).click()
  await expect(autre.getByText("Ce mot de passe n'ouvre pas")).toBeVisible()
  await autre.getByLabel(/Mot de passe/).fill('étoile du matin'); await autre.getByRole('button', { name: 'Ouvrir' }).click()
  await autre.getByRole('button', { name: 'Remplacer ma progression' }).click()
  await expect(autre.getByRole('button', { name: /^Il est tout proche.*Relire$/ })).toBeVisible()
  await autre.context().close()
})

test('un fichier étranger est refusé sans rien changer', async ({ page }) => {
  await entrer(page)
  const avant = await lire(page)
  await page.getByRole('link', { name: 'Moi' }).click()
  await page.locator('input[type=file]').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"a":1') })
  await expect(page.getByText(/n'est pas une sauvegarde de Qurb/)).toBeVisible()
  expect(await lire(page)).toEqual(avant)
})

test('des données abîmées ne sont jamais effacées sans accord', async ({ page }) => {
  await entrer(page)
  await ecrire(page, { version: 1, jours: 'cassé' })
  await page.reload()
  await expect(page.getByRole('heading', { name: /ne s'ouvre pas/ })).toBeVisible()
  await page.getByRole('button', { name: 'Repartir de zéro' }).click()
  expect(await lire(page)).toEqual({ version: 1, jours: 'cassé' })
  await page.getByRole('button', { name: /tout effacer/ }).click()
  await expect(page.getByText('Qurb, la proximité')).toBeVisible()
})

test('sans réseau, la récitation prévient au lieu de se taire', async ({ page }) => {
  /* Le lecteur de WebKit contourne les routes de Playwright : on refuse la lecture à la source. */
  await page.addInitScript(() => { HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException('', 'NotSupportedError')) })
  await page.route('https://everyayah.com/**', (r) => r.abort())
  await entrer(page)
  await page.getByRole('link', { name: 'Coran' }).click()
  await page.getByRole('button', { name: 'Écouter la sourate' }).click()
  await expect(page.getByText(/n’a pas pu démarrer/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Écouter la sourate' })).toBeVisible()
})

for (const [nom, chemins] of [
  ['les pages', ['', 'apprendre', 'apprendre/bases', 'apprendre/coeur', 'priere', 'priere/lecons', 'priere/ablutions', 'coran/1', 'coran/113/memoriser', 'moi', 'kaaba', 'medine']],
  ['leçons 1 à 7', TOUS.slice(0, 7).map((n) => `seance/${n}`)],
  ['leçons 8 à 14', TOUS.slice(7).map((n) => `seance/${n}`)],
] as const) test(`rien ne déborde à 375 px : ${nom}`, async ({ page }) => {
  test.setTimeout(240_000)
  await page.setViewportSize({ width: 375, height: 667 })
  await entrer(page)
  await ecrire(page, garde(TOUS, { favoris: ['lecon:10', 'lecon:14'], revisions: { 1: { palier: 0, prochaine: '2027-01-01' } } }))
  await page.reload()
  for (const c of chemins) {
    await page.goto(`#/${c}`)
    for (let etape = 0; etape < (c.startsWith('seance') ? 4 : 1); etape++) {
      if (etape) await etapeSuivante(page)
      const trop = await page.evaluate(() => [...document.querySelectorAll('.app *')].filter((e) => !e.closest('svg') && e.getBoundingClientRect().width > 0 && (e.getBoundingClientRect().right > 376 || e.getBoundingClientRect().left < -1)).map((e) => e.className || e.tagName).slice(0, 5))
      expect(trop, `${c} étape ${etape}`).toEqual([])
    }
  }
})

test('hors ligne après une première visite', async ({ page, context, browserName }) => {
  test.skip(browserName === 'webkit', 'Playwright ne simule pas le mode hors ligne des service workers dans WebKit')
  await entrer(page)
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined))
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Il est tout proche' })).toBeVisible()
  await page.getByRole('link', { name: 'Coran' }).click()
  await expect(page.getByRole('heading', { name: 'Al-Fatiha' })).toBeVisible()
})

test('sans 3D, les dessins fixes prennent le relais', async ({ page }) => {
  await page.addInitScript(() => {
    const g = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, t: string, ...a: unknown[]) { return t === 'webgl2' ? null : (g as (...x: unknown[]) => unknown).call(this, t, ...a) } as typeof g
  })
  await entrer(page)
  await expect(page.locator('.repli-salle svg')).toBeVisible()
  await page.getByRole('link', { name: 'Prière' }).click()
  await expect(page.locator('.silhouette')).toBeVisible()
  await page.getByRole('button', { name: 'Position suivante' }).click()
  await expect(page.getByRole('heading', { name: 'La récitation' })).toBeVisible()
  await expect(page.getByText('Glisse pour tourner')).toHaveCount(0)
})

test('la Kaaba s’affiche en 3D', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Le moteur WebKit de test prépare la 3D trop lentement hors d’un Mac')
  await page.setViewportSize({ width: 360, height: 500 })
  await entrer(page)
  await page.getByRole('link', { name: 'Apprendre' }).click()
  await page.getByRole('button', { name: 'La Kaaba' }).click()
  await expect(page.locator('.visite .toile.prete')).toBeVisible({ timeout: 30_000 })
  await page.getByRole('button', { name: 'Approcher la Pierre noire' }).click()
  await expect(page.getByRole('button', { name: 'Prendre du recul' })).toBeVisible()
})

test('Médine s’affiche en 3D, puis rend le clavier à son lien', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Le moteur WebKit de test prépare la 3D trop lentement hors d’un Mac')
  await page.setViewportSize({ width: 360, height: 500 })
  await entrer(page)
  await page.getByRole('link', { name: 'Apprendre' }).click()
  const lien = page.getByRole('button', { name: 'Médine' })
  await lien.click()
  await expect(page.getByRole('dialog', { name: /mosquée du Prophète/ })).toBeVisible()
  await expect(page.getByText('La 3D se prépare.').or(page.getByText("Glisse pour changer d'angle."))).toBeVisible()
  await expect(page.locator('.visite .toile.prete')).toBeVisible({ timeout: 40_000 })
  await expect(page.locator('.tabs')).toHaveAttribute('inert', '')
  await page.getByRole('button', { name: 'Approcher le Dôme vert' }).click()
  await expect(page.getByRole('button', { name: 'Prendre du recul' })).toBeVisible()
  await expect(page.getByText(/broderies/)).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(lien).toBeFocused()
})

test('sans 3D, chaque lieu montre son dessin, sans bouton sans effet', async ({ page }) => {
  await page.addInitScript(() => {
    const g = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, t: string, ...a: unknown[]) { return t === 'webgl2' ? null : (g as (...x: unknown[]) => unknown).call(this, t, ...a) } as typeof g
  })
  await entrer(page)
  for (const lieu of ['kaaba', 'medine']) {
    await page.goto(`#/${lieu}`)
    await expect(page.locator('.visite .dessin')).toBeVisible()
    await expect(page.getByText('Évocation, pas un relevé exact.')).toBeVisible()
    await expect(page.getByRole('button', { name: /Approcher/ })).toHaveCount(0)
  }
})

/** Jusqu'au dernier écran, prêt à terminer. */
const jusquALaFin = async (p: Page) => { await expect(p.locator('.sess')).toBeVisible(); while (true) { await debloquer(p); if ((await suite(p).textContent()) === 'Terminer') return; await continuer(p) } }
/** Va au bout d'une leçon déjà ouverte, quelle que soit sa forme. */
const auBout = async (p: Page) => {
  await jusquALaFin(p)
  await continuer(p)
  await expect(p.getByRole('dialog', { name: 'Leçon terminée' })).toBeVisible()
}

test('relire une leçon faite ne touche ni sa date ni celle en cours', async ({ page }) => {
  await entrer(page)
  const avant = garde([1], { enCours: { 2: { etape: 3, vu: '2027-01-03' } } })
  await ecrire(page, avant)
  await page.reload()
  await page.goto('#/seance/1')
  await continuer(page)
  await expect(page.locator('.bar .n')).toHaveText('Texte')
  expect(await lire(page)).toEqual(avant)
  await auBout(page)
  await expect(page.getByRole('heading', { name: 'Relue, en entier' })).toBeVisible()
  expect(await lire(page)).toEqual(avant)
})

test('seule une sourate apprise en entier entre en révision', async ({ page }) => {
  await entrer(page)
  await faireLecon1(page) // un verset sur quatre
  expect(await lire(page)).toHaveProperty('revisions', {})
  await page.goto('#/seance/4')
  await auBout(page)
  expect(await lire(page)).toMatchObject({ revisions: { 112: { palier: 0, prochaine: '2027-01-05' } } })
})

test('la copie faite, elle n’est plus proposée', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(Navigator.prototype, 'canShare', { value: undefined, configurable: true }) })
  await entrer(page)
  await ecrire(page, garde(TOUS))
  await page.reload()
  await page.getByRole('button', { name: /Garder une copie/ }).click()
  await page.getByRole('button', { name: /^Sauvegarder/ }).click()
  await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Créer le fichier' }).click()])
  await expect(page.getByText('Sauvegarde créée.')).toBeVisible()
  await page.getByRole('link', { name: 'Accueil' }).click()
  await expect(page.getByRole('heading', { name: 'Tu as tout lu' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Garder une copie/ })).toHaveCount(0)
})

/** Une seconde fenêtre sur les mêmes données ; la première garde son écran d'avant. */
const secondeFenetre = async (p: Page) => {
  const autre = await p.context().newPage()
  await autre.clock.install({ time: new Date('2027-01-04T10:00:00+01:00') })
  await autre.emulateMedia({ reducedMotion: 'reduce' })
  await autre.goto('')
  await expect(autre.getByRole('heading', { name: 'Il est tout proche' })).toBeVisible()
  return autre
}

test('deux fenêtres : cocher une prière dans l’ancienne garde la leçon faite dans l’autre', async ({ page }) => {
  await entrer(page)
  await faireLecon1(await secondeFenetre(page))
  await page.locator('.pray5 button').first().click()
  await expect(page.getByRole('heading', { name: "L'intention d'abord" })).toBeVisible()
  expect(await lire(page)).toMatchObject({ lecons: { 1: { fait: '2027-01-04' } }, prieres: { '2027-01-04': [true, false, false, false, false] } })
})

test('deux fenêtres : en revenant sur l’ancienne, elle montre où on en est', async ({ page }) => {
  await entrer(page)
  await faireLecon1(await secondeFenetre(page))
  await expect(page.getByRole('heading', { name: 'Il est tout proche' })).toBeVisible()
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await expect(page.getByRole('heading', { name: "L'intention d'abord" })).toBeVisible()
})

for (const [nom, partir] of [
  ['quitter le Coran', (p: Page) => p.getByRole('link', { name: 'Moi' }).click()],
  ['ouvrir une leçon depuis le Coran', (p: Page) => p.getByRole('button', { name: /^Ce que tu récites déjà/ }).click()],
] as const) test(`${nom} coupe la récitation`, async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { pauses: number }
    w.pauses = 0
    HTMLMediaElement.prototype.play = () => Promise.resolve()
    HTMLMediaElement.prototype.pause = () => { w.pauses++ }
    /* Aucun son chargé : le lecteur ne sort pas du téléphone et ne signale rien de lui-même. */
    Object.defineProperty(HTMLMediaElement.prototype, 'src', { set() {}, get: () => '', configurable: true })
  })
  await page.route('https://everyayah.com/**', (r) => r.abort())
  await entrer(page)
  await page.getByRole('link', { name: 'Coran' }).click()
  await page.getByRole('button', { name: 'Écouter la sourate' }).click()
  await expect(page.getByRole('button', { name: 'Arrêter' })).toBeVisible()
  expect(await page.evaluate(() => (window as unknown as { pauses: number }).pauses)).toBe(0)
  await partir(page)
  await expect.poll(() => page.evaluate(() => (window as unknown as { pauses: number }).pauses)).toBe(1)
})

test('deux fenêtres : toucher une prière déjà cochée ailleurs ne la décoche pas', async ({ page }) => {
  await entrer(page)
  const autre = await secondeFenetre(page)
  await autre.locator('.pray5 button').first().click()
  await expect(autre.locator('.pray5 button').first()).toHaveAttribute('aria-pressed', 'true')
  await page.locator('.pray5 button').first().click()
  await expect(page.locator('.pray5 button').first()).toHaveAttribute('aria-pressed', 'true')
})

test('le partage refusé par le navigateur, la sauvegarde se télécharge', async ({ page }) => {
  await page.addInitScript(() => {
    Object.assign(Navigator.prototype, { canShare: () => true, share: () => Promise.reject(new DOMException('Permission denied', 'NotAllowedError')) })
  })
  await entrer(page)
  await page.goto('#/moi')
  await page.getByRole('button', { name: /^Sauvegarder/ }).click()
  await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Créer le fichier' }).click()])
  await expect(page.getByText('Sauvegarde créée.')).toBeVisible()
})

test('le partage annulé ne compte pas comme une sauvegarde', async ({ page }) => {
  await page.addInitScript(() => {
    Object.assign(Navigator.prototype, { canShare: () => true, share: () => Promise.reject(new DOMException('annulé', 'AbortError')) })
  })
  await entrer(page)
  await page.goto('#/moi')
  await page.getByRole('button', { name: /^Sauvegarder/ }).click()
  await page.getByRole('button', { name: 'Créer le fichier' }).click()
  await expect(page.getByRole('button', { name: 'Créer le fichier' })).toBeEnabled()
  await expect(page.getByText('Sauvegarde créée.')).toHaveCount(0)
})

test('une écriture refusée n’annonce pas une leçon terminée', async ({ page }) => {
  await entrer(page)
  await page.goto('#/seance/1')
  await jusquALaFin(page)
  await page.evaluate(() => {
    const vrai = IDBObjectStore.prototype.put
    Object.assign(window, { rendre: () => { IDBObjectStore.prototype.put = vrai } })
    IDBObjectStore.prototype.put = () => { throw new DOMException('plein', 'QuotaExceededError') }
  })
  await continuer(page)
  await expect(page.getByText(/refusé l’enregistrement/)).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Une lumière de plus' })).toHaveCount(0)
  await page.evaluate(() => (window as never as { rendre(): void }).rendre())
  await continuer(page)
  await expect(page.getByRole('heading', { name: 'Une lumière de plus' })).toBeVisible()
})

test('une feuille fermée par son bouton rend le clavier à son lien', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Safari ne donne pas le clavier à un bouton touché')
  await entrer(page)
  await page.goto('#/moi')
  const lien = page.getByRole('button', { name: /^Sauvegarder/ })
  await lien.click()
  await page.getByRole('button', { name: 'Fermer' }).click()
  await expect(lien).toBeFocused()
})

test('leçon fermée pendant l’enregistrement : l’accueil reste utilisable', async ({ page }) => {
  await entrer(page)
  await page.goto('#/seance/1')
  await jusquALaFin(page)
  await page.evaluate(() => {
    /* L'écriture n'aboutit qu'une fois la leçon fermée. */
    const vrai = Object.getOwnPropertyDescriptor(IDBTransaction.prototype, 'oncomplete')!
    Object.defineProperty(IDBTransaction.prototype, 'oncomplete', { ...vrai, set(f) { vrai.set!.call(this, () => setTimeout(f, 1500)) } })
  })
  await continuer(page)
  await page.getByRole('button', { name: 'Fermer la leçon' }).click()
  await expect(page.getByRole('heading', { name: "L'intention d'abord" })).toBeVisible()
  await expect(page.locator('.app')).not.toHaveClass(/cine/)
  await page.getByRole('link', { name: 'Coran' }).click()
  await expect(page.getByRole('link', { name: 'Coran' })).toHaveAttribute('aria-current', 'page')
})

test('une adresse changée pendant le premier affichage est suivie', async ({ page }) => {
  await entrer(page)
  await page.addInitScript(() => {
    /* L'adresse change juste avant que l'application n'écoute : aucun événement ne la préviendra. */
    const vrai = window.addEventListener.bind(window)
    window.addEventListener = ((t: string, ...a: unknown[]) => {
      if (t === 'hashchange') history.replaceState(null, '', '#/coran/112')
      return (vrai as (...x: unknown[]) => void)(t, ...a)
    }) as typeof window.addEventListener
  })
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Al-Ikhlas' })).toBeVisible()
})

/** Retient la préparation de la 3D jusqu'à `__pret()`, ou la fait échouer avec `__echec()`, et compte les contextes ouverts. */
const piloter3D = (p: Page) => p.addInitScript(() => {
  const w = window as unknown as { pret: boolean; echec: boolean; contextes: WebGL2RenderingContext[] }
  w.contextes = []
  const g = HTMLCanvasElement.prototype.getContext as (...x: unknown[]) => unknown
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...a: unknown[]) {
    const c = g.apply(this, a)
    if (a[0] === 'webgl2' && c && !w.contextes.includes(c as WebGL2RenderingContext)) w.contextes.push(c as WebGL2RenderingContext)
    return c
  } as typeof HTMLCanvasElement.prototype.getContext
  const proto = WebGL2RenderingContext.prototype
  const ext = proto.getExtension, param = proto.getProgramParameter
  proto.getExtension = function (this: WebGL2RenderingContext, n: string) { return n === 'KHR_parallel_shader_compile' ? { COMPLETION_STATUS_KHR: 0x91b1 } : (ext as (this: WebGL2RenderingContext, n: string) => unknown).call(this, n) } as typeof ext
  proto.getProgramParameter = function (prog: WebGLProgram, q: number) {
    if (q === 0x91b1) return !!w.pret || !!w.echec
    if (q === this.LINK_STATUS && w.echec) return false
    return param.call(this, prog, q)
  }
})
const vivants = (p: Page) => p.evaluate(() => (window as unknown as { contextes: WebGL2RenderingContext[] }).contextes.filter((c) => !c.isContextLost()).length)
const decider = (p: Page, quoi: 'pret' | 'echec') => p.evaluate((q) => { (window as unknown as Record<string, boolean>)[q] = true }, quoi)
const LIEUX = [
  { lieu: 'kaaba', bouton: 'Approcher la Pierre noire', geste: 'Glisse pour tourner autour.' },
  { lieu: 'medine', bouton: 'Approcher le Dôme vert', geste: "Glisse pour changer d'angle." },
]

for (const { lieu, bouton, geste } of LIEUX) {
  test(`${lieu} : le texte et le bouton suivent l’état de la 3D, et l’approche fait l’aller-retour`, async ({ page, browserName }) => {
    /* Deux préparations de la 3D, lentes sans carte graphique. */
    test.setTimeout(100_000)
    test.skip(browserName === 'webkit', 'Le moteur WebKit de test prépare la 3D trop lentement hors d’un Mac')
    await piloter3D(page)
    await entrer(page)
    await page.goto(`#/${lieu}`)
    const bas = page.locator('.visite .bas p')
    await expect(bas).toContainText('La 3D se prépare. Évocation')
    await expect(page.getByRole('button', { name: /Approcher|recul/ })).toHaveCount(0)
    await decider(page, 'pret')
    await expect(bas).toContainText(`${geste} Évocation`, { timeout: 40_000 })
    await expect(bas).not.toContainText('se prépare')
    const b = page.locator('.visite .btn.verre')
    await expect(b).toHaveText(bouton)
    await expect(b).toHaveAttribute('aria-pressed', 'false')
    await b.click()
    await expect(b).toHaveText('Prendre du recul')
    await expect(b).toHaveAttribute('aria-pressed', 'true')
    await b.click()
    await expect(b).toHaveText(bouton)
    await expect(b).toHaveAttribute('aria-pressed', 'false')
    await b.click()
    await page.getByRole('button', { name: 'Fermer' }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await page.goto(`#/${lieu}`)
    await expect(b).toHaveText(bouton, { timeout: 40_000 })
  })
}

test('une 3D qui échoue à se préparer laisse le dessin, sans bouton ni promesse', async ({ page }) => {
  await piloter3D(page)
  await entrer(page)
  await page.goto('#/medine')
  await expect(page.getByText('La 3D se prépare.')).toBeVisible()
  await decider(page, 'echec')
  /* Le journal de l'échec attend la fin de la compilation : long dans le WebKit de test. */
  await expect(page.locator('.visite .toile.absente .dessin')).toBeVisible({ timeout: 40_000 })
  await expect(page.locator('.visite .bas p')).toHaveText('Évocation, pas un relevé exact.')
  await expect(page.locator('.visite canvas')).toHaveCount(0)
  await expect(page.locator('.visite button')).toHaveCount(0)
})

test('deux lieux ouverts l’un après l’autre : un seul contexte de lieu vivant', async ({ page }) => {
  await piloter3D(page)
  await entrer(page)
  /* La salle de l'accueil garde le sien. */
  await expect.poll(() => vivants(page)).toBe(1)
  for (const lieu of ['kaaba', 'medine', 'kaaba', '', 'medine']) {
    await page.goto(`#/${lieu}`)
    await expect(page.locator('.visite')).toHaveCount(lieu ? 1 : 0)
    await expect(page.locator('.visite canvas')).toHaveCount(lieu ? 1 : 0)
    await expect.poll(() => vivants(page)).toBe(lieu ? 2 : 1)
  }
})

test('« Cinq piliers » garde la Kaaba, ses textes et son bouton', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Le moteur WebKit de test prépare la 3D trop lentement hors d’un Mac')
  await piloter3D(page)
  await entrer(page)
  await page.goto('#/seance/7')
  const seance = page.getByRole('dialog', { name: 'Leçon : Cinq piliers' })
  await expect(seance.getByText('La 3D se prépare.')).toBeVisible()
  await decider(page, 'pret')
  await expect(seance.locator('.visite .bas p')).toHaveText("Glisse pour tourner autour. Évocation, pas un relevé exact. Les broderies n'imitent aucune écriture.", { timeout: 40_000 })
  await expect(seance.getByRole('img', { name: /^La Kaaba en trois dimensions/ })).toBeVisible()
  await seance.getByRole('button', { name: 'Approcher la Pierre noire' }).click()
  await expect(seance.getByRole('button', { name: 'Prendre du recul' })).toHaveAttribute('aria-pressed', 'true')
  await seance.getByRole('button', { name: 'Continuer' }).click()
  await expect(seance.locator('.visite')).toHaveCount(0)
  await expect.poll(() => vivants(page)).toBe(1)
})

test('les paroles à dire tiennent au-dessus des boutons, sans défiler', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 757 })
  await entrer(page)
  await page.getByRole('link', { name: 'Prière' }).click()
  for (let i = 1; i <= 7; i++) {
    const paroles = (await page.locator('.paroles > div').last().locator('p').last().boundingBox())!, boutons = (await page.locator('.nav2 .btn').last().boundingBox())!
    expect(paroles.y + paroles.height, `position ${i}`).toBeLessThanOrEqual(boutons.y)
    if (i < 7) await page.getByRole('button', { name: 'Position suivante' }).click()
  }
})

test('les sources d’une position s’ouvrent à la demande', async ({ page }) => {
  await entrer(page)
  await page.getByRole('link', { name: 'Prière' }).click()
  await page.getByRole('button', { name: 'Position suivante' }).click()
  await expect(page.getByRole('button', { name: /^Hadith/ })).toHaveCount(0)
  const lien = page.getByRole('button', { name: 'Précisions et sources' })
  /* Au clavier : Safari ne donne pas le focus à un bouton touché. */
  await lien.press('Enter')
  const feuille = page.getByRole('dialog', { name: 'La récitation' })
  await expect(feuille.getByText('La position des mains à ce moment varie selon les écoles.')).toBeVisible()
  await expect(feuille.getByText('La phonétique est approximative')).toBeVisible()
  await feuille.getByRole('button', { name: 'Coran 1:2' }).click()
  await expect(page.getByRole('dialog', { name: 'Coran 1:2' })).toBeVisible()
  /* Chaque Échap ferme une feuille, puis rend le clavier au lien. */
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog', { name: 'Coran 1:2' })).toHaveCount(0)
  await expect(feuille).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(feuille).toHaveCount(0)
  await expect(lien).toBeFocused()
})

test('dans une leçon, un seul bouton mène de position en position, puis à la suite', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 757 })
  await entrer(page)
  await ecrire(page, garde([], { enCours: { 5: { etape: 2, vu: '2027-01-04' } } }))
  await page.reload()
  await page.goto('#/seance/5')
  await expect(page.locator('.bar .n')).toHaveText('Pratique')
  await expect(page.locator('.body .nav2')).toHaveCount(0)
  for (const nom of ["L'inclinaison", 'Le redressement', 'La prosternation', "L'assise"]) {
    await expect(page.getByRole('heading', { name: nom, exact: true })).toBeVisible()
    /* Les paroles entières se lisent sans défiler, même après être descendu à la position d'avant. */
    await expect.poll(() => page.locator('.body').evaluate((e) => e.scrollTop)).toBe(0)
    const paroles = (await page.locator('.paroles').boundingBox())!, pied = (await page.locator('.foot').boundingBox())!
    expect(paroles.y + paroles.height, nom).toBeLessThanOrEqual(pied.y + 1)
    if (nom !== "L'assise") { await expect(suite(page)).toHaveText('Position suivante'); await page.locator('.body').evaluate((e) => e.scrollTo(0, 900)); await continuer(page) }
  }
  await expect(suite(page)).toHaveText('Continuer')
  /* Revenir voir une position ne reprend pas la main sur la suite. */
  await page.getByRole('button', { name: "L'inclinaison" }).click()
  await expect(suite(page)).toHaveText('Continuer')
  await expect(async () => { await continuer(page, { timeout: 2000 }); await expect(page.locator('.bar .n')).toHaveText('Question 1', { timeout: 300 }) }).toPass()
})

for (const [largeur, hauteur] of [[360, 757], [390, 844], [430, 932]] as const) {
  test(`une rak’a en ${largeur}x${hauteur} : chaque parole se lit sans défiler`, async ({ page }) => {
    await page.setViewportSize({ width: largeur, height: hauteur })
    await entrer(page)
    await ecrire(page, garde([], { enCours: { 7: { etape: 2, vu: '2027-01-04' } } }))
    await page.reload()
    await page.goto('#/seance/7')
    for (let i = 1; i <= 7; i++) {
      await expect(page.locator('.fil button').nth(i - 1)).toHaveAttribute('aria-current', 'step')
      const paroles = (await page.locator('.paroles').boundingBox())!, pied = (await page.locator('.foot').boundingBox())!
      expect(paroles.y + paroles.height, `position ${i}`).toBeLessThanOrEqual(pied.y + 1)
      if (i < 7) await continuer(page)
    }
  })
}

test('un double appui ne saute pas la dernière position', async ({ page }) => {
  await entrer(page)
  await ecrire(page, garde([], { enCours: { 5: { etape: 2, vu: '2027-01-04' } } }))
  await page.reload()
  await page.goto('#/seance/5')
  await page.getByRole('button', { name: 'La prosternation', exact: true }).click()
  await page.waitForTimeout(450)
  await suite(page).evaluate((b: HTMLButtonElement) => { b.click(); setTimeout(() => b.click(), 120) })
  await page.waitForTimeout(400)
  await expect(page.getByRole('heading', { name: "L'assise" })).toBeVisible()
  await expect(page.locator('.bar .n')).toHaveText('Pratique')
})

test('lire les précisions arrête l’enchaînement, et la pause garde le clavier', async ({ page }) => {
  await entrer(page)
  await ecrire(page, garde([], { enCours: { 5: { etape: 2, vu: '2027-01-04' } } }))
  await page.clock.install()
  await page.reload()
  await page.goto('#/seance/5')
  await page.getByRole('button', { name: 'Enchaîner' }).press('Enter')
  const pause = page.getByRole('button', { name: 'Pause' })
  await page.clock.runFor(4300)
  await expect(page.getByRole('heading', { name: 'Le redressement' })).toBeVisible()
  await expect(pause).toBeFocused()
  await page.getByRole('button', { name: 'Précisions et sources' }).click()
  await page.clock.runFor(9000)
  await expect(page.getByRole('dialog', { name: 'Le redressement' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Enchaîner' })).toHaveCount(1)
})

test('après sept leçons, une question de révision d’abord, notée une fois', async ({ page }) => {
  await entrer(page)
  await ecrire(page, garde([1, 2, 3, 4, 5, 6, 7]))
  await page.reload()
  await page.getByRole('button', { name: /10 minutes/ }).click()
  await expect(page.getByText('Te souviens-tu ? Coran 2:186', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Tout proche', exact: true }).click()
  await expect(page.getByText('Il est tout proche, Coran 2:186', { exact: true })).toBeVisible()
  await expect.poll(async () => (await lire(page) as { rappels?: unknown }).rappels).toEqual({ 1: { palier: 1, prochaine: '2027-01-11' } })
  await continuer(page)
  await expect(page.locator('.bar .n')).toHaveText('Leçon')
  await page.getByRole('button', { name: 'Fermer la leçon' }).click()
  await page.getByRole('button', { name: /10 minutes|Reprendre où/ }).click()
  await expect(page.locator('.bar .n')).toHaveText('Leçon')
})

test('remettre les gestes dans l’ordre, une erreur ne coûte rien', async ({ page }) => {
  await entrer(page)
  await ecrire(page, garde([], { enCours: { 11: { etape: 2, vu: '2027-01-04' } } }))
  await page.reload()
  await page.getByRole('button', { name: /Reprendre où/ }).click()
  await expect(suite(page)).toBeDisabled()
  await page.locator('.ranger button', { hasText: 'Les pieds' }).click()
  await expect(page.getByText('Une autre étape vient avant.')).toBeVisible()
  for (const g of ['Les mains', 'La bouche et le nez', 'Le visage', 'Les bras', 'La tête', 'Les pieds']) await page.locator('.ranger button', { hasText: g }).click()
  await expect(page.locator('.ordre li')).toHaveText(['Les mains', 'La bouche et le nez', 'Le visage', 'Les bras', 'La tête', 'Les pieds'])
  await expect(page.locator('.ordre')).toBeFocused()
  await expect(suite(page)).toBeEnabled()
})

test('de mémoire, le geste ne se montre qu’après', async ({ page }) => {
  await entrer(page)
  await ecrire(page, garde([], { enCours: { 13: { etape: 2, vu: '2027-01-04' } } }))
  await page.reload()
  await page.getByRole('button', { name: /Reprendre où/ }).click()
  for (const [i, g] of ['Les mains', 'La bouche et le nez', 'Le visage', 'Les bras', 'La tête', 'Les pieds'].entries()) {
    await expect(page.locator('.pz h3')).toHaveText(`Étape ${i + 1} sur 6`)
    await expect(page.locator('.sess')).not.toContainText(g)
    await expect(suite(page)).toHaveText('Vérifier'); await continuer(page)
    await expect(page.locator('.pz h3')).toContainText(g)
    if (i < 5) { await expect(suite(page)).toHaveText('Étape suivante'); await continuer(page) }
  }
  await expect(suite(page)).toHaveText('Continuer')
})

test('la question de révision se passe d’un toucher, et ne revient pas de la journée', async ({ page }) => {
  await entrer(page)
  await ecrire(page, garde([1, 2, 3, 4, 5, 6, 7]))
  await page.reload()
  await page.goto('#/seance/12')
  await expect(suite(page)).toHaveText('Passer cette question')
  await continuer(page)
  await expect(page.locator('.bar .n')).toHaveText('Leçon')
  await expect.poll(async () => (await lire(page) as { rappelLe?: string }).rappelLe).toBe('2027-01-04')
  await page.getByRole('button', { name: 'Fermer la leçon' }).click()
  await page.goto('#/seance/8')
  await expect(page.locator('.bar .n')).toHaveText('Leçon')
  expect(await lire(page)).toMatchObject({ rappels: { 1: { palier: 0, prochaine: '2027-01-05' } } })
})

test('un moment au calme : trois temps, puis les questions', async ({ page }) => {
  await reprendreA(page, 14)
  for (const t of ['Purifier', 'Invoquer']) { await expect(page.locator('.temps h2')).toHaveText(t); await continuer(page) }
  /* Le téléphone ferme l'application pendant la prière : elle rouvre au même temps. */
  await expect(page.locator('.temps h2')).toHaveText('Prier')
  await expect.poll(async () => ((await lire(page)) as { enCours: Record<number, { rang?: number }> }).enCours[14]?.rang).toBe(2)
  await page.goto('about:blank'); await page.goto('')
  await page.getByRole('button', { name: /Reprendre où/ }).click()
  await expect(page.locator('.temps h2')).toHaveText('Prier')
  await continuer(page)
  await expect(page.locator('.bar .n')).toHaveText('Question 1')
})

test('la pratique renvoie à la leçon d’avant, et on y revient ensuite', async ({ page }) => {
  await reprendreA(page, 6)
  await page.getByRole('button', { name: 'Un pas vers Lui', exact: true }).click()
  await expect(page.getByRole('dialog', { name: 'Leçon : Un pas vers Lui' })).toBeVisible()
  await auBout(page)
  await expect(page.getByText('Déjà commencée')).toBeVisible()
  await quitter(page, 'Reprendre')
  await expect(page.getByRole('dialog', { name: 'Leçon : Toujours revenir' })).toBeVisible()
  await expect(page.locator('.bar .n')).toHaveText('Pratique')
  await expect(page.getByText('si besoin')).toHaveCount(0)
})

test('les ablutions se revoient depuis la page Prière', async ({ page }) => {
  await entrer(page)
  await page.getByRole('link', { name: 'Prière' }).click()
  await page.getByRole('link', { name: 'Les ablutions' }).click()
  await expect(page.getByRole('heading', { name: 'Les mains 3 fois' })).toBeVisible()
  await page.getByRole('link', { name: "Une rak'a" }).click()
  await expect(page.getByRole('heading', { name: 'Le takbîr' })).toBeVisible()
})

const reprendreA = async (p: Page, lecon: number) => {
  await entrer(p)
  await ecrire(p, garde([], { enCours: { [lecon]: { etape: 2, vu: '2027-01-04' } } }))
  await p.reload()
  await p.getByRole('button', { name: /Reprendre où/ }).click()
}

test('relire une leçon à situations, même avec des erreurs, ne change rien à ce qui est gardé', async ({ page }) => {
  await entrer(page)
  const avant = garde(TOUS, { rappels: { 8: { palier: 2, prochaine: '2027-02-01' } } })
  await ecrire(page, avant)
  await page.reload()
  await page.goto('#/seance/10')
  await page.locator('.bar .n').waitFor()
  await etapeSuivante(page); await etapeSuivante(page)
  await page.getByRole('button', { name: 'Je prie ainsi' }).click()
  await expect(page.getByText('Pas tout à fait.')).toBeVisible()
  await auBout(page)
  expect(await lire(page)).toEqual(avant)
})

test('une situation manquée revient à la fin, les réponses dans un autre ordre', async ({ page }) => {
  await reprendreA(page, 10)
  await expect(page.getByText('Situation 1 sur 4')).toBeVisible()
  const avant = await page.locator('.opts button').allTextContents()
  await page.getByRole('button', { name: 'Je prie ainsi' }).click()
  await expect(async () => { await debloquer(page); await continuer(page, { timeout: 2000 }); await expect(page.locator('.bar .n')).toHaveText('À revoir', { timeout: 200 }) }).toPass({ intervals: [50], timeout: 20_000 })
  const apres = await page.locator('.opts button').allTextContents()
  expect([...apres].sort()).toEqual([...avant].sort())
  expect(apres).not.toEqual(avant)
})

test('de mémoire, un double appui sur Vérifier laisse voir la réponse', async ({ page }) => {
  await reprendreA(page, 13)
  await expect(page.locator('.pz h3')).toHaveText('Étape 1 sur 6')
  await page.waitForTimeout(450)
  await suite(page).dblclick()
  await expect(page.locator('.pz h3')).toContainText('Les mains', { timeout: 2000 })
})

test('au toucher, passer des ablutions à une rak’a n’affiche pas de contour', async ({ browser }, info) => {
  const page = await (await browser.newContext({ ...info.project.use, baseURL: info.project.use.baseURL, hasTouch: true })).newPage()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await entrer(page)
  await page.getByRole('link', { name: 'Prière' }).tap()
  for (const nom of ['Les ablutions', "Une rak'a", 'Les ablutions']) {
    const lien = page.locator('.choix').getByRole('link', { name: nom })
    await lien.tap()
    await expect(lien).toHaveAttribute('aria-current', 'page')
    await page.waitForTimeout(200)
    expect(await lien.evaluate((a) => getComputedStyle(a).outlineStyle), nom).toBe('none')
  }
  await page.context().close()
})

test('aux ablutions, le bouton reste sous le doigt et rien ne cache la figure', async ({ page }) => {
  await entrer(page)
  await page.goto('#/priere/ablutions')
  const bouton = page.getByRole('button', { name: 'Étape suivante' })
  const depart = (await bouton.boundingBox())!
  const onglets = (await page.locator('.choix').boundingBox())!, toile = (await page.locator('.scene .toile').boundingBox())!
  expect(toile.y).toBeGreaterThanOrEqual(onglets.y + onglets.height)
  for (let i = 1; i < 6; i++) {
    await page.mouse.click(depart.x + depart.width / 2, depart.y + depart.height / 2)
    await expect(page.locator('.fil [aria-current=step]')).toHaveAttribute('aria-label', await page.locator('.fil button').nth(i).getAttribute('aria-label') ?? '')
    await expect(page.getByRole('dialog')).toHaveCount(0)
  }
})

test('d’une page de la prière à l’autre, on repart du haut et le clavier suit', async ({ page }) => {
  await entrer(page)
  await page.goto('#/priere/ablutions')
  await page.locator('.view').evaluate((v) => v.scrollTo(0, 9999))
  await page.locator('.choix').getByRole('link', { name: "Une rak'a" }).evaluate((a: HTMLElement) => a.click())
  await expect(page.locator('.choix').getByRole('link', { name: "Une rak'a" })).toBeFocused()
  expect(await page.locator('.view').evaluate((v) => v.scrollTop)).toBe(0)
})

const gardeDe = async (p: Page) => (await lire(p)) as { lecons: Record<string, { contenu: number }>; enCours: Record<string, { etape: number; fautes?: number[] }> }

test('ouverte puis refermée sans avancer, une leçon n’est pas « commencée »', async ({ page }) => {
  await entrer(page)
  await ecrire(page, garde([1, 2, 3, 4, 5, 6, 7]))
  await page.reload()
  await page.goto('#/seance/12')
  await continuer(page) // la question de révision, passée
  await expect(page.locator('.bar .n')).toHaveText('Leçon')
  await page.getByRole('button', { name: 'Fermer la leçon' }).click()
  await expect(page.getByRole('button', { name: /10 minutes/ })).toBeVisible()
  await expect(page.getByRole('button', { name: /Reprendre/ })).toHaveCount(0)
  expect((await gardeDe(page)).enCours).toEqual({})
})

test('deux questions manquées : fermée après la première reprise, seule la seconde revient', async ({ page }) => {
  await entrer(page)
  await ecrire(page, garde([], { enCours: { 1: { etape: 5, vu: '2027-01-04', fautes: [0, 1] } } }))
  await page.reload()
  await page.getByRole('button', { name: /Reprendre où/ }).click()
  await expect(page.getByText('Encore une fois, pour la retenir. 1 sur 2')).toBeVisible()
  await page.getByRole('button', { name: 'Tout proche', exact: true }).click()
  await continuer(page)
  await expect(page.getByText('Encore une fois, pour la retenir. 2 sur 2')).toBeVisible()
  await expect.poll(async () => (await gardeDe(page)).enCours[1]?.fautes).toEqual([1])
  await page.goto('about:blank'); await page.goto('')
  await page.getByRole('button', { name: /Reprendre où/ }).click()
  await expect(page.getByText('Encore une fois, pour la retenir. 1 sur 1')).toBeVisible()
  await expect(page.getByRole('button', { name: /Ni l/ })).toBeVisible()
})

test('en grand texte, la fin s’ouvre sur son titre, et Apprendre sous la bande de l’heure', async ({ page }) => {
  await entrer(page)
  await page.addStyleTag({ content: ':root{--haut:59px!important}' })
  await page.getByRole('link', { name: 'Choisir une autre leçon' }).click()
  expect((await page.getByRole('heading', { name: 'Apprendre' }).boundingBox())!.y).toBeGreaterThanOrEqual(59)
  await page.getByRole('link', { name: 'Accueil' }).click()
  await ecrire(page, garde([2], { enCours: { 1: { etape: 4, vu: '2027-01-04' } } }))
  await page.setViewportSize({ width: 360, height: 420 })
  await page.reload()
  await page.getByRole('button', { name: /Reprendre où/ }).click()
  await page.getByRole('button', { name: /Ni l/ }).click()
  await continuer(page)
  await expect(page.getByRole('button', { name: "M'arrêter là" })).toBeFocused()
  expect(await page.locator('.fin').evaluate((e) => [e.scrollHeight > e.clientHeight, e.scrollTop])).toEqual([true, 0])
})

test('relire une leçon corrigée ne retient que la version lue, avec une fin brève', async ({ page }) => {
  await entrer(page)
  const avant = garde(TOUS, { enCours: {}, lecons: { ...garde(TOUS).lecons, 14: { fait: '2026-12-24', contenu: 1 } } })
  await ecrire(page, avant)
  await page.reload()
  await page.goto('#/seance/14')
  /* Lisible pour de vrai : sous le titre, et rien par-dessus. */
  expect(await page.locator('.corrige').evaluate((e) => { const r = e.getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === e && r.y >= document.querySelector('.lecon h1')!.getBoundingClientRect().bottom })).toBe(true)
  await auBout(page)
  await expect(page.locator('.app')).toHaveClass(/cine breve/)
  expect(await lire(page)).toEqual({ ...avant, lecons: { ...avant.lecons, 14: { fait: '2026-12-24', contenu: 2 } } })
})

test('relire une sourate apprise en entier ne l’ajoute pas à la révision', async ({ page }) => {
  await entrer(page)
  const avant = garde([1, 2, 3, 4])
  await ecrire(page, avant)
  await page.reload()
  await page.goto('#/seance/4')
  await auBout(page)
  expect(await lire(page)).toEqual(avant)
})

test('deux fenêtres sur la même leçon : finie dans l’une, l’autre ne la remet pas en cours', async ({ page }) => {
  await entrer(page)
  await page.goto('#/seance/1')
  await continuer(page)
  await expect.poll(async () => (await gardeDe(page)).enCours[1]?.etape).toBe(1)
  const autre = await page.context().newPage()
  await autre.clock.install({ time: new Date('2027-01-04T10:00:00+01:00') })
  await autre.emulateMedia({ reducedMotion: 'reduce' })
  await autre.goto('#/seance/1')
  await auBout(autre)
  await continuer(page)
  await expect(page.locator('.bar .n')).toHaveText('Pratique')
  /* Une prière cochée ensuite prouve que l'écriture précédente est passée. */
  await page.getByRole('button', { name: 'Fermer la leçon' }).click()
  await page.locator('.pray5 button').first().click()
  await expect(page.locator('.pray5 button').first()).toHaveAttribute('aria-pressed', 'true')
  const fin = await gardeDe(page)
  expect(fin.enCours).toEqual({})
  expect(fin.lecons[1]?.contenu).toBe(1)
})

/* Avec l'horloge réelle et un processeur ralenti : le second appui attend alors son tour derrière l'affichage. */
test('un double appui sur Terminer ne traverse pas l’écran de fin', async ({ browser, browserName }, info) => {
  const page = await (await browser.newContext({ ...info.project.use, baseURL: info.project.use.baseURL })).newPage()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await entrer(page)
  await ecrire(page, garde([], { enCours: { 1: { etape: 4, vu: '2027-01-02' } } }))
  await page.goto('about:blank'); await page.goto('#/seance/1')
  await page.getByRole('button', { name: /Ni l/ }).click()
  await page.waitForTimeout(800)
  /* Deux appuis au même endroit, dans la moitié droite du bouton. */
  const b = (await suite(page).boundingBox())!, x = b.x + b.width * 0.75, y = b.y + b.height / 2
  await page.evaluate(() => { const w = window as unknown as { appuis: number[] }; w.appuis = []; addEventListener('click', (e) => w.appuis.push(e.timeStamp), true) })
  const attendre = (ms: number) => new Promise((ok) => setTimeout(ok, ms))
  if (browserName === 'chromium') {
    /* Envoyés sans attendre la page : sinon, ralentie, elle retarde le second appui de plusieurs secondes. */
    const c = await page.context().newCDPSession(page)
    await c.send('Emulation.setCPUThrottlingRate', { rate: 16 })
    const appui = () => Promise.all((['mousePressed', 'mouseReleased'] as const).map((type) => c.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 })))
    const premier = appui()
    await attendre(150)
    await Promise.all([premier, appui()])
  } else {
    const premier = page.mouse.click(x, y)
    await attendre(150)
    await Promise.all([premier, page.mouse.click(x, y)])
  }
  await page.waitForTimeout(1500)
  const [un, deux] = await page.evaluate(() => (window as unknown as { appuis: number[] }).appuis)
  expect(deux! - un!).toBeLessThan(300)
  await expect(page.getByRole('dialog', { name: 'Leçon terminée' })).toBeVisible()
  await page.context().close()
})

test('avec les animations, un bouton de fin encore invisible ne répond pas', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await entrer(page)
  await page.goto('#/seance/1')
  await jusquALaFin(page)
  await continuer(page)
  const bouton = page.getByRole('dialog', { name: 'Leçon terminée' }).getByRole('button', { name: 'Continuer' })
  await bouton.waitFor()
  await page.waitForTimeout(800)
  await bouton.evaluate((b: HTMLElement) => b.click())
  await expect(page.getByRole('dialog', { name: 'Leçon terminée' })).toBeVisible()
  await expect(async () => { await bouton.evaluate((b: HTMLElement) => b.click(), undefined, { timeout: 500 }); await expect(page.getByRole('dialog', { name: "Leçon : L'intention d'abord" })).toBeVisible({ timeout: 300 }) }).toPass({ timeout: 15_000 })
})

test('cinq onglets, et chaque leçon se ferme sur l’écran d’où elle vient', async ({ page }) => {
  await entrer(page)
  await ecrire(page, garde([1, 2, 7], { favoris: ['lecon:4'] }))
  await page.reload()
  await expect(page.getByRole('navigation', { name: 'Onglets' }).getByRole('link')).toHaveText(['Accueil', 'Apprendre', 'Prière', 'Coran', 'Moi'])
  for (const [chemin, lecon, revient] of [
    ['apprendre/bases', /L'intention d'abord/, 'Les bases'], ['priere/lecons', /^Le grand lavage/, 'La prière'],
    ['coran/1', /^Ce que tu récites déjà/, 'Al-Fatiha'], ['moi', /^Un pas vers Lui/, 'Tes lumières'],
  ] as const) {
    await page.goto(`#/${chemin}`)
    await page.getByRole('button', { name: lecon }).first().click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.getByRole('button', { name: 'Fermer la leçon' }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page.getByRole('heading', { name: revient, exact: true }), chemin).toBeVisible()
    await expect(page).toHaveURL(new RegExp(`#/${chemin}$`))
  }
})

test('une leçon finie depuis sa rubrique y ramène, avec son étoile', async ({ page }) => {
  await entrer(page)
  await page.goto('#/apprendre/bases')
  await expect(page.locator('.allumee')).toHaveCount(0)
  await page.getByRole('button', { name: /^Il est tout proche/ }).click()
  await auBout(page)
  await quitter(page, "M'arrêter là")
  await expect(page.getByRole('heading', { name: 'Les bases' })).toBeVisible()
  await expect(page.getByRole('button', { name: /^Il est tout proche.*Terminée\. Relire$/ })).toBeVisible()
  await expect(page.locator('.allumee')).toHaveCount(1)
})

test('de la galerie à une rubrique et retour : même hauteur, même arche', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 560 })
  await entrer(page)
  await page.goto('#/apprendre')
  const vue = page.locator('.view'), lien = page.getByRole('link', { name: 'Le cœur' })
  await vue.evaluate((v) => v.scrollTo(0, 180))
  await lien.press('Enter')
  await expect(page.getByRole('heading', { name: 'Le cœur' })).toBeFocused()
  expect(await vue.evaluate((v) => v.scrollTop)).toBe(0)
  await page.goBack()
  await expect(lien).toBeFocused()
  expect(await vue.evaluate((v) => v.scrollTop)).toBe(180)
})

test('un favori se garde à toute étape, se retrouve dans Moi, et s’enlève', async ({ page }) => {
  await entrer(page)
  await page.goto('#/seance/4')
  await continuer(page)
  await expect(page.locator('.bar .n')).toHaveText('Texte')
  const signet = page.getByRole('button', { name: 'Garder dans tes favoris' })
  await expect(signet).toHaveAttribute('aria-pressed', 'false')
  await signet.click()
  await expect(signet).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.bar .n')).toHaveText('Texte')
  await page.goto('about:blank'); await page.goto('#/moi')
  await page.getByRole('button', { name: /^Un pas vers Lui.*Reprendre$/ }).click()
  await expect(signet).toHaveAttribute('aria-pressed', 'true')
  await signet.click()
  await expect(signet).toHaveAttribute('aria-pressed', 'false')
  await page.getByRole('button', { name: 'Fermer la leçon' }).click()
  await expect(page.getByText(/touche le signet/)).toBeVisible()
  expect(await lire(page)).toMatchObject({ version: 2, enCours: { 4: { etape: 1 } } })
})

test('deux fenêtres : chacune garde un favori, les deux restent', async ({ page }) => {
  await entrer(page)
  const autre = await secondeFenetre(page)
  for (const [p, n] of [[page, 1], [autre, 5]] as const) {
    await p.goto(`#/seance/${n}`)
    await p.getByRole('button', { name: 'Garder dans tes favoris' }).click()
    await expect(p.getByRole('button', { name: 'Garder dans tes favoris' })).toHaveAttribute('aria-pressed', 'true')
  }
  expect(await lire(page)).toMatchObject({ favoris: ['lecon:1', 'lecon:5'] })
})

for (const nom of ['enRoute', 'complet'] as const) test(`les données de la version en ligne s’ouvrent, et un favori s’y ajoute : ${nom}`, async ({ page }) => {
  await entrer(page)
  const avant = V2[nom], n = Object.keys(avant.lecons)[0]!
  await ecrire(page, avant)
  await page.reload()
  await expect(page.locator('.hero h1')).toBeVisible()
  expect(await lire(page)).toEqual(avant)
  await page.goto(`#/seance/${n}`)
  await page.getByRole('button', { name: 'Garder dans tes favoris' }).click()
  await expect(page.getByRole('button', { name: 'Garder dans tes favoris' })).toHaveAttribute('aria-pressed', 'true')
  expect(await lire(page)).toEqual({ ...avant, favoris: [`lecon:${n}`] })
})

test('la galerie hors ligne, images des lieux comprises', async ({ page, context, browserName }) => {
  test.skip(browserName === 'webkit', 'Playwright ne simule pas le mode hors ligne des service workers dans WebKit')
  await entrer(page)
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined))
  await context.setOffline(true)
  await page.reload()
  await page.getByRole('link', { name: 'Apprendre' }).click()
  await expect.poll(() => page.locator('.lieux').evaluate((l) => [...l.querySelectorAll('image, img')].length)).toBe(2)
  const charge = await page.evaluate(() => Promise.all([...document.querySelectorAll('.lieux image, .lieux img')].map((i) => fetch(i.getAttribute('href') ?? (i as HTMLImageElement).src).then((r) => r.ok))))
  expect(charge).toEqual([true, true])
})

test('deux leçons enchaînées depuis une rubrique : on revient à la rubrique, et l’adresse directe ramène à l’accueil', async ({ page }) => {
  await entrer(page)
  await page.goto('#/apprendre/bases')
  await page.getByRole('button', { name: /^Il est tout proche/ }).click()
  await auBout(page)
  await quitter(page, 'Continuer')
  await expect(page.getByRole('dialog', { name: "Leçon : L'intention d'abord" })).toBeVisible()
  await page.getByRole('button', { name: 'Fermer la leçon' }).click()
  await expect(page).toHaveURL(/#\/apprendre\/bases$/)
  await expect(page.getByRole('heading', { name: 'Les bases' })).toBeVisible()
  /* Ouverte par son adresse, sans écran avant elle : la fermeture mène à l'accueil. */
  await page.goto('about:blank'); await page.goto('#/seance/5')
  await page.getByRole('button', { name: 'Fermer la leçon' }).click()
  await expect(page).toHaveURL(/#\/$/)
  await expect(page.locator('.hero h1')).toBeVisible()
})

test('un lieu fermé, au bouton ou au clavier, ramène à la galerie', async ({ page }) => {
  await entrer(page)
  await page.goto('#/apprendre')
  for (const [nom, fermer] of [['La Kaaba', () => page.getByRole('button', { name: 'Fermer', exact: true }).click()], ['Médine', () => page.keyboard.press('Escape')]] as const) {
    await page.getByRole('button', { name: nom, exact: true }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await fermer()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page).toHaveURL(/#\/apprendre$/)
    await expect(page.getByRole('heading', { name: 'Apprendre' })).toBeVisible()
  }
})

/* Le même appui en retard, sans dépendre de la vitesse de la machine : il est créé à l'arrivée de l'écran de fin, puis traité une demi-seconde après. */
test('un appui fait à l’arrivée de la fin et traité plus tard ne la traverse pas', async ({ browser }, info) => {
  const contexte = await browser.newContext({ ...info.project.use }), page = await contexte.newPage()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await entrer(page)
  await ecrire(page, garde([], { enCours: { 1: { etape: 4, vu: '2027-01-02' } } }))
  await page.goto('about:blank'); await page.goto('#/seance/1')
  await page.getByRole('button', { name: /Ni l/ }).click()
  await page.waitForTimeout(450)
  /* La page guette elle-même l'écran de fin : le lanceur, lui, le verrait parfois trop tard. */
  await page.evaluate(() => {
    const images = () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)))
    new MutationObserver(async (_, guet) => {
      const b = document.querySelector('.fin .btn.or')
      if (!b) return
      guet.disconnect()
      await images()
      const appui = new MouseEvent('click', { bubbles: true, cancelable: true })
      await new Promise((ok) => setTimeout(ok, 500))
      b.dispatchEvent(appui)
      document.body.dataset.appui = 'traite'
    }).observe(document.body, { childList: true, subtree: true })
  })
  await suite(page).click()
  await expect(page.locator('body[data-appui="traite"]')).toBeAttached()
  const fin = page.getByRole('dialog', { name: 'Leçon terminée' })
  await page.waitForTimeout(300)
  await expect(fin).toBeVisible()
  /* Un appui fait maintenant, lui, répond. */
  await fin.getByRole('button', { name: 'Continuer' }).click()
  await expect(page.getByRole('dialog', { name: "Leçon : L'intention d'abord" })).toBeVisible()
  await contexte.close()
})

test('sur un petit écran, le haut de la bienvenue reste lisible', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 420 })
  await page.goto('')
  for (const [titre, suivant] of [['Qurb, la proximité', 'Commencer'], ['Garde-la sur ton téléphone', 'Continuer'], ['Ce que tu vas lire', /entrer/]] as const) {
    const ecran = page.getByRole('main', { name: 'Bienvenue' })
    await expect(page.getByRole('heading', { name: titre })).toBeVisible()
    await ecran.evaluate((e) => e.scrollTo(0, 0))
    expect((await ecran.locator('> *').first().boundingBox())!.y).toBeGreaterThanOrEqual(0)
    await page.getByRole('button', { name: suivant }).click()
  }
})

test('une leçon refermée rend l’écran à la hauteur où il était', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 560 })
  await entrer(page)
  await ecrire(page, garde(TOUS))
  await page.reload()
  for (const [chemin, zone, lecon] of [['apprendre/bases', '.view', 'Cinq piliers'], ['priere/lecons', '.view', 'Regarde comment il faisait'], ['moi', '.view', 'Il est tout proche'], ['coran/1', '.defile', 'Ce que tu récites déjà']] as const) {
    await page.goto(`#/${chemin}`)
    const bouton = page.getByRole('button', { name: new RegExp(`^${lecon}`) })
    await bouton.waitFor()
    await page.locator(zone).first().evaluate((v) => v.scrollTo(0, 120))
    await bouton.evaluate((b: HTMLElement) => b.click())
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.getByRole('button', { name: 'Fermer la leçon' }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    expect(await page.locator(zone).first().evaluate((v) => v.scrollTop), chemin).toBe(120)
  }
})

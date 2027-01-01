import { expect, test, type Page } from '@playwright/test'

const suite = (p: Page) => p.locator('.foot .btn')
const entrer = async (p: Page) => {
  await p.goto('')
  await p.getByRole('button', { name: 'Commencer' }).click()
  await p.getByRole('button', { name: 'Continuer' }).click()
  await p.getByRole('button', { name: /entrer/ }).click()
  await expect(p.getByRole('heading', { name: 'Il est tout proche' })).toBeVisible()
}
const faireJour1 = async (p: Page) => {
  await p.getByRole('button', { name: /10 minutes|Reprendre/ }).click()
  while (!/Question/.test((await p.locator('.bar .n').textContent())!)) await suite(p).click()
  await expect(suite(p)).toBeDisabled()
  await p.getByRole('button', { name: 'Juge' }).click()
  await expect(p.getByText('Pas tout à fait.')).toBeVisible()
  await suite(p).click()
  await p.getByRole('button', { name: /Ni l/ }).click()
  await expect(p.getByText('Exact.')).toBeVisible()
  await suite(p).click()
  await expect(p.getByRole('heading', { name: 'Une lumière de plus' })).toBeVisible()
  await p.getByRole('button', { name: /Revenir/ }).click()
}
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

test('première ouverture, séance entière, puis retour le lendemain', async ({ page }) => {
  const erreurs: string[] = [], dehors: string[] = []
  page.on('pageerror', (e) => erreurs.push(e.message))
  page.on('request', (r) => { if (!/^(http:\/\/localhost:4199|data:|blob:)/.test(r.url())) dehors.push(r.url()) })
  await entrer(page)
  await faireJour1(page)
  await expect(page.getByRole('heading', { name: 'À demain, si tu veux' })).toBeVisible()
  await page.clock.setSystemTime(new Date('2027-01-05T08:00:00+01:00'))
  await page.reload()
  await expect(page.getByRole('heading', { name: "L'intention d'abord" })).toBeVisible()
  await page.getByRole('link', { name: 'Moi' }).click()
  await expect(page.getByRole('heading', { name: '1 lumière' })).toBeVisible()
  expect(erreurs).toEqual([])
  expect(dehors).toEqual([])
})

test('fermée en pleine séance, elle reprend à la même étape', async ({ page }) => {
  await entrer(page)
  await page.getByRole('button', { name: /10 minutes/ }).click()
  await suite(page).click(); await suite(page).click()
  await expect(page.locator('.bar .n')).toHaveText('Pratique')
  await expect.poll(async () => ((await lire(page)) as { enCours: { etape: number } }).enCours?.etape).toBe(2)
  await page.goto('about:blank'); await page.goto('')
  await page.getByRole('button', { name: /Reprendre/ }).click()
  await expect(page.locator('.bar .n')).toHaveText('Pratique')
})

test('le bouton retour ferme la séance, sans quitter l’application', async ({ page }) => {
  await entrer(page)
  await page.getByRole('button', { name: /10 minutes/ }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByRole('button', { name: /10 minutes/ })).toBeVisible()
})

test('version courte, puis séance complète', async ({ page }) => {
  await entrer(page)
  await page.getByRole('button', { name: /2 minutes/ }).click()
  await expect(page.locator('.bar .n')).toHaveText('Texte')
  await suite(page).click()
  await page.getByRole('button', { name: /Revenir/ }).click()
  await page.getByRole('button', { name: 'Faire la séance complète' }).click()
  await expect(page.locator('.bar .n')).toHaveText('Leçon')
})

test('une journée à venir ne s’ouvre pas par son adresse', async ({ page }) => {
  await entrer(page)
  await page.goto('#/seance/5')
  await expect(page.getByRole('button', { name: /10 minutes/ })).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('sauvegarde protégée, puis restauration sur un autre appareil', async ({ page, browser }, info) => {
  await page.addInitScript(() => { Object.defineProperty(Navigator.prototype, 'canShare', { value: undefined, configurable: true }) })
  await entrer(page)
  await faireJour1(page)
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
  await expect(autre.getByRole('heading', { name: '1 lumière' })).toBeVisible()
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

test('aucun écran ne déborde à 375 px', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 })
  await entrer(page)
  const jours = Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((n) => [n, { fait: `2026-12-${20 + n}`, courte: false, contenu: 1 }]))
  await ecrire(page, { version: 1, jours, enCours: null, prieres: {}, revisions: { 1: { palier: 0, prochaine: '2027-01-01' } }, reglages: { theme: 'auto', recitateur: 'husary' }, accueilVu: true, seancesSauvees: 0 })
  await page.reload()
  for (const c of ['', 'priere', 'coran/1', 'coran/113/memoriser', 'moi', 'kaaba', 'medine', ...[1, 2, 3, 4, 5, 6, 7].map((n) => `seance/${n}`)]) {
    await page.goto(`#/${c}`)
    for (let etape = 0; etape < (c.startsWith('seance') ? 4 : 1); etape++) {
      if (etape) await suite(page).click()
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
  await page.getByRole('button', { name: /Kaaba/ }).click()
  await expect(page.locator('.visite .toile.prete')).toBeVisible({ timeout: 30_000 })
  await page.getByRole('button', { name: 'Approcher la Pierre noire' }).click()
  await expect(page.getByRole('button', { name: 'Prendre du recul' })).toBeVisible()
})

test('Médine s’affiche en 3D, puis rend le clavier à son lien', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Le moteur WebKit de test prépare la 3D trop lentement hors d’un Mac')
  await page.setViewportSize({ width: 360, height: 500 })
  await entrer(page)
  const lien = page.getByRole('button', { name: /mosquée du Prophète/ })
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

const fait = (jour: number, courte = false) => ({ fait: `2026-12-${20 + jour}`, courte, contenu: 1 })
const garde = (jours: number[], plus: object = {}) => ({ version: 1, jours: Object.fromEntries(jours.map((n) => [n, fait(n)])), enCours: null, prieres: {}, revisions: {}, reglages: { theme: 'auto', recitateur: 'husary' }, accueilVu: true, seancesSauvees: 0, ...plus })
/** Va au bout d'une séance déjà ouverte, quelle que soit sa forme. */
const auBout = async (p: Page) => {
  const fin = p.getByRole('dialog', { name: 'Séance terminée' })
  await expect(p.locator('.sess')).toBeVisible()
  for (let dernier = false; !dernier; ) {
    if (await suite(p).isDisabled()) await p.locator('.opts button').first().click()
    dernier = (await suite(p).textContent()) === 'Terminer'
    await suite(p).click()
  }
  await expect(fin).toBeVisible()
}

test('relire une journée faite ne touche ni sa date ni la séance en cours', async ({ page }) => {
  await entrer(page)
  const avant = garde([1], { enCours: { jour: 2, etape: 3, debut: '2027-01-03' } })
  await ecrire(page, avant)
  await page.reload()
  await page.goto('#/seance/1')
  await suite(page).click()
  await expect(page.locator('.bar .n')).toHaveText('Texte')
  expect(await lire(page)).toEqual(avant)
  await auBout(page)
  await expect(page.getByRole('heading', { name: 'Relue, en entier' })).toBeVisible()
  expect(await lire(page)).toEqual(avant)
})

test('seule une sourate apprise en entier, en séance complète, entre en révision', async ({ page }) => {
  await entrer(page)
  await faireJour1(page) // un verset sur quatre
  expect(await lire(page)).toHaveProperty('revisions', {})
  await ecrire(page, garde([1, 2, 3]))
  await page.reload()
  await page.getByRole('button', { name: /2 minutes/ }).click()
  await auBout(page)
  expect(await lire(page)).toMatchObject({ jours: { 4: { courte: true } } })
  expect(await lire(page)).toHaveProperty('revisions', {})
  await page.getByRole('button', { name: /Revenir/ }).click()
  await page.getByRole('button', { name: 'Faire la séance complète' }).click()
  await auBout(page)
  expect(await lire(page)).toMatchObject({ jours: { 4: { courte: false } }, revisions: { 112: { palier: 0, prochaine: '2027-01-05' } } })
})

test('la copie faite, elle n’est plus proposée', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(Navigator.prototype, 'canShare', { value: undefined, configurable: true }) })
  await entrer(page)
  await ecrire(page, garde([1, 2, 3, 4, 5, 6, 7]))
  await page.reload()
  await page.getByRole('button', { name: /Garder une copie/ }).click()
  await page.getByRole('button', { name: /^Sauvegarder/ }).click()
  await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Créer le fichier' }).click()])
  await expect(page.getByText('Sauvegarde créée.')).toBeVisible()
  await page.getByRole('link', { name: "Aujourd'hui" }).click()
  await expect(page.getByRole('heading', { name: 'Les sept premières lumières' })).toBeVisible()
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

test('deux fenêtres : cocher une prière dans l’ancienne garde la séance faite dans l’autre', async ({ page }) => {
  await entrer(page)
  await faireJour1(await secondeFenetre(page))
  await page.locator('.pray5 button').first().click()
  await expect(page.getByRole('heading', { name: 'À demain, si tu veux' })).toBeVisible()
  expect(await lire(page)).toMatchObject({ jours: { 1: { fait: '2027-01-04' } }, prieres: { '2027-01-04': [true, false, false, false, false] } })
})

test('deux fenêtres : en revenant sur l’ancienne, elle montre où on en est', async ({ page }) => {
  await entrer(page)
  await faireJour1(await secondeFenetre(page))
  await expect(page.getByRole('heading', { name: 'Il est tout proche' })).toBeVisible()
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await expect(page.getByRole('heading', { name: 'À demain, si tu veux' })).toBeVisible()
})

test('quitter le Coran coupe la récitation', async ({ page }) => {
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
  await page.getByRole('link', { name: 'Moi' }).click()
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

const completerApresLaCourte = async (p: Page) => {
  await entrer(p)
  await p.getByRole('button', { name: /2 minutes/ }).click()
  await auBout(p)
  await p.getByRole('button', { name: /Revenir/ }).click()
  await p.getByRole('button', { name: 'Faire la séance complète' }).click()
}

test('compléter une journée courte : fermée en route, elle reprend à la même étape', async ({ page }) => {
  await completerApresLaCourte(page)
  await suite(page).click(); await suite(page).click()
  await expect(page.locator('.bar .n')).toHaveText('Pratique')
  await expect.poll(async () => ((await lire(page)) as { enCours: { etape: number } }).enCours?.etape).toBe(2)
  await page.goto('about:blank'); await page.goto('')
  await page.getByRole('button', { name: 'Faire la séance complète' }).click()
  await expect(page.locator('.bar .n')).toHaveText('Pratique')
})

test('compléter une ancienne journée garde l’étape de la séance en cours', async ({ page }) => {
  await entrer(page)
  await ecrire(page, { version: 1, jours: { 1: { fait: '2027-01-02', courte: true, contenu: 1 } }, enCours: { jour: 2, etape: 2, debut: '2027-01-04' }, prieres: {}, revisions: {}, reglages: { theme: 'auto', recitateur: 'husary' }, accueilVu: true, seancesSauvees: 0 })
  await page.reload()
  await page.goto('#/seance/1')
  await suite(page).click()
  await page.getByRole('button', { name: 'Fermer la séance' }).click()
  await page.getByRole('button', { name: /Reprendre/ }).click()
  await expect(page.locator('.bar .n')).toHaveText('Pratique')
})

test('compléter une journée courte n’annonce pas une lumière de plus', async ({ page }) => {
  await completerApresLaCourte(page)
  await auBout(page)
  await expect(page.getByRole('heading', { name: 'Une lumière de plus' })).toHaveCount(0)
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

test('une écriture refusée n’annonce pas une journée terminée', async ({ page }) => {
  await entrer(page)
  await page.getByRole('button', { name: /2 minutes/ }).click()
  await page.evaluate(() => {
    const vrai = IDBObjectStore.prototype.put
    Object.assign(window, { rendre: () => { IDBObjectStore.prototype.put = vrai } })
    IDBObjectStore.prototype.put = () => { throw new DOMException('plein', 'QuotaExceededError') }
  })
  await suite(page).click()
  await expect(page.getByText(/refusé l’enregistrement/)).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Une lumière de plus' })).toHaveCount(0)
  await page.evaluate(() => (window as never as { rendre(): void }).rendre())
  await suite(page).click()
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

test('séance fermée pendant l’enregistrement : l’accueil reste utilisable', async ({ page }) => {
  await entrer(page)
  await page.getByRole('button', { name: /2 minutes/ }).click()
  await page.evaluate(() => {
    /* L'écriture n'aboutit qu'une fois la séance fermée. */
    const vrai = Object.getOwnPropertyDescriptor(IDBTransaction.prototype, 'oncomplete')!
    Object.defineProperty(IDBTransaction.prototype, 'oncomplete', { ...vrai, set(f) { vrai.set!.call(this, () => setTimeout(f, 1500)) } })
  })
  await suite(page).click()
  await page.getByRole('button', { name: 'Fermer la séance' }).click()
  await expect(page.getByText('Une lumière allumée').or(page.getByRole('button', { name: 'Faire la séance complète' })).first()).toBeVisible()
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

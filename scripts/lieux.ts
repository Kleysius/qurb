/** Photographie les lieux en 3D pour les arches d'« Apprendre ». À relancer si une scène change : npm run build, puis npx vite preview --port 4199, puis node scripts/lieux.ts */
import { writeFileSync } from 'node:fs'
import { chromium } from '@playwright/test'

const adresse = process.argv[2] ?? 'http://localhost:4199/qurb/', dossier = process.argv[3] ?? 'src/lieux'
const navigateur = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] })
/* La Kaaba la nuit, Médine le jour : deux heures, comme les autres arches. */
for (const [lieu, heure, l, h] of [['kaaba', 'dark', 600, 708], ['medine', 'light', 600, 708]] as const) {
  const p = await navigateur.newPage({ viewport: { width: l, height: h }, deviceScaleFactor: 1, colorScheme: heure })
  await p.goto(adresse)
  await p.getByRole('button', { name: 'Commencer' }).click()
  await p.getByRole('button', { name: 'Continuer' }).click()
  await p.getByRole('button', { name: /entrer/ }).click()
  await p.goto(`${adresse}#/${lieu}`)
  await p.addStyleTag({ content: '.visite .bas,.lieu header,.toast{display:none!important}.app{max-width:none!important}' })
  await p.locator('.visite .toile.prete').waitFor({ timeout: 40_000 })
  await p.waitForTimeout(4000)
  const image = (await p.locator('.visite').screenshot()).toString('base64')
  const webp = await p.evaluate(async (s) => {
    const i = new Image(); i.src = `data:image/png;base64,${s}`; await i.decode()
    const c = document.createElement('canvas'); c.width = 360; c.height = 425
    c.getContext('2d')!.drawImage(i, 0, 0, c.width, c.height)
    return c.toDataURL('image/webp', 0.8).split(',')[1]!
  }, image)
  writeFileSync(`${dossier}/${lieu}.webp`, Buffer.from(webp, 'base64'))
  await p.close()
}
await navigateur.close()

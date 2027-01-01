/** Icônes dessinées par calcul, comme les ornements : node scripts/icones.ts */
import { chromium } from '@playwright/test'
import { writeFileSync } from 'node:fs'

const etoile = (R: number, n = 8, creux = 0.7654) => Array.from({ length: n * 2 }, (_, k) => { const a = (k * Math.PI) / n - Math.PI / 2, r = k % 2 ? R * creux : R; return `${k ? 'L' : 'M'}${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}` }).join('') + 'Z'
const corde = (n: number, k: number, R: number) => Array.from({ length: n }, (_, i) => { const p = (j: number) => { const a = (j / n) * 2 * Math.PI; return `${(R * Math.cos(a)).toFixed(2)} ${(R * Math.sin(a)).toFixed(2)}` }; return `M${p(i)}L${p(i + k)}` }).join('')
/** `t` : taille du motif ; les icônes découpées par Android demandent plus de marge. */
const dessin = (t: number, rayon: number) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><radialGradient id="f" cx=".5" cy=".42" r=".75"><stop stop-color="#15765b"/><stop offset=".6" stop-color="#0a4636"/><stop offset="1" stop-color="#04211a"/></radialGradient><linearGradient id="o" x2="0" y2="1"><stop stop-color="#fff0c4"/><stop offset=".5" stop-color="#eab955"/><stop offset="1" stop-color="#b17a22"/></linearGradient><radialGradient id="h"><stop stop-color="#ffdf94" stop-opacity=".75"/><stop offset="1" stop-color="#ffdf94" stop-opacity="0"/></radialGradient></defs><rect width="200" height="200" rx="${rayon}" fill="url(#f)"/><g transform="translate(100 100) scale(${t})"><path d="${corde(16, 5, 88)}" stroke="#e0ad4a" stroke-width="1.6" opacity=".75"/><circle r="88" fill="none" stroke="#e0ad4a" stroke-width="2"/><circle r="74" fill="url(#h)"/><path d="${etoile(44)}" fill="url(#o)" stroke="#fff3d2" stroke-width="1.2"/><path d="${etoile(20)}" fill="#0a4636"/><path d="${etoile(9)}" fill="#ffe2a0"/></g></svg>`

writeFileSync('public/icone.svg', dessin(0.95, 44))
const b = await chromium.launch()
for (const [nom, c, t] of [['icone-192', 192, 0.95], ['icone-512', 512, 0.95], ['icone-512-pleine', 512, 0.78], ['apple-touch-icon', 180, 0.9]] as const) {
  const p = await b.newPage({ viewport: { width: c, height: c } })
  await p.setContent(`<style>*{margin:0}svg{display:block;width:100vw}</style>${dessin(t, 0)}`)
  await p.screenshot({ path: `public/${nom}.png` })
}
await b.close()

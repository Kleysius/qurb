import type { ReactNode } from 'react'

/* Ornements calculés : la même étoile à huit branches partout. */
export const etoile = (x: number, y: number, R: number) => {
  let p = ''
  for (let k = 0; k < 16; k++) { const a = (k * Math.PI) / 8, r = k % 2 ? R * 0.7654 : R; p += `${k ? 'L' : 'M'}${(x + r * Math.cos(a)).toFixed(1)} ${(y + r * Math.sin(a)).toFixed(1)}` }
  return p + 'Z'
}
/** Polygone étoilé {n/k}. */
const polygone = (n: number, k: number, R: number) => {
  let d = ''
  const vus = new Set<number>()
  for (let s = 0; s < n; s++) {
    if (vus.has(s)) continue
    let i = s, debut = true
    do { vus.add(i); const a = (i / n) * 2 * Math.PI - Math.PI / 2; d += `${debut ? 'M' : 'L'}${(R * Math.cos(a)).toFixed(2)} ${(R * Math.sin(a)).toFixed(2)}`; debut = false; i = (i + k) % n } while (i !== s)
    d += 'Z'
  }
  return d
}
const arc = (x: number, y: number, w: number, h: number) => {
  const r = w / 2, s = y + r * 1.18
  return `M${x} ${y + h}V${s}C${x} ${s - r * 0.72} ${x + r * 0.52} ${y + r * 0.22} ${x + r} ${y}C${x + w - r * 0.52} ${y + r * 0.22} ${x + w} ${s - r * 0.72} ${x + w} ${s}V${y + h}Z`
}

export const Etoile = ({ className }: { className?: string }) => <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><path d={etoile(12, 12, 11)} /></svg>

const TRACES = ([[16, 5, 97, 0.95], [16, 4, 97, 0.6], [16, 3, 97, 0.4], [16, 5, 58, 0.9], [16, 4, 36, 0.9]] as const).map(([n, k, r, o]) => [polygone(n, k, r), o] as const)
export const Rosace = () => (
  <svg className="ros" viewBox="-100 -100 200 200" aria-hidden="true">
    {TRACES.map(([d, o], i) => <path key={i} className="tr" pathLength={1} style={{ animationDelay: `${i * 0.18}s` }} opacity={o} d={d} />)}
    <circle r="97.5" opacity=".7" /><circle r="58.5" opacity=".5" />
  </svg>
)

/** Arche d'une étape : trente étoiles et une clef. Sert aussi de repli à la salle en 3D. */
export function Arche({ faits, courante, sombre }: { faits: number; courante?: boolean; sombre: boolean }) {
  const c = sombre ? ['#0f2a21', '#06110d', '#173d30', '#0a1a14'] : ['#b39a69', '#0a3b2e', '#15604b', '#06281f']
  let on = '', off = ''
  for (let i = 0; i < 30; i++) { const s = etoile(18 + (i % 5) * 12, 101 - Math.floor(i / 5) * 12, 5.9); if (i < faits) on += s; else off += s }
  const clef = etoile(42, 29, 7) + etoile(42, 29, 3.4)
  if (faits > 30) on += clef; else off += clef
  return (
    <svg viewBox="0 0 84 118" aria-hidden="true">
      <path d={arc(1, 2, 82, 114)} fill={c[0]} stroke={courante ? '#ffd98a' : sombre ? '#1d4536' : '#8f7747'} strokeWidth={courante ? 1.8 : 1} />
      <path d={arc(8, 11, 68, 101)} fill={c[1]} />{courante && <path d={arc(8, 11, 68, 101)} fill="url(#lueur)" />}
      <path d={off} fill={c[3]} stroke={c[2]} strokeWidth=".8" /><path d={on} fill="#ffd27a" stroke="#fff0c6" strokeWidth=".6" />
    </svg>
  )
}

export const PRIERES = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const
const CIELS = [['#31406b', '#f0b488'], ['#5aa6b8', '#f7e7b6'], ['#4f8f8d', '#f3c86f'], ['#5b2f4e', '#f08a4b'], ['#0a1430', '#3c5a78']] as const
const ASTRE = [62, 30, 42, 66, 24]
export function Heure({ i, sombre }: { i: number; sombre: boolean }) {
  const y = ASTRE[i]!
  return (
    <svg viewBox="0 0 64 84" aria-hidden="true">
      <defs><linearGradient id={`ciel${i}`} x2="0" y2="1"><stop stopColor={CIELS[i]![0]} /><stop offset="1" stopColor={CIELS[i]![1]} /></linearGradient><clipPath id={`baie${i}`}><path d={arc(7, 8, 50, 70)} /></clipPath></defs>
      <path d={arc(1, 1, 62, 82)} fill={`url(#${sombre ? 'nuit' : 'pierre'})`} /><path d={arc(7, 8, 50, 70)} fill="#08261e" />
      <g className="lum" clipPath={`url(#baie${i})`}><path d="M0 0h64v84H0z" fill={`url(#ciel${i})`} />
        {i === 4 ? <><circle cx="32" cy={y + 12} r="8" fill="#fff3d2" /><path d={etoile(20, 58, 2.5) + etoile(45, 52, 2) + etoile(40, 66, 1.6)} fill="#fff" /></> : <circle cx="32" cy={y} r="9" fill="#fff3cf" />}
      </g>
      <path d={arc(7, 8, 50, 70)} fill="none" stroke="url(#or)" strokeWidth="1.6" />
    </svg>
  )
}

export const Degrades = () => (
  <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true"><defs>
    <linearGradient id="lueur" x2="0" y2="1"><stop offset=".45" stopColor="#ffce6e" stopOpacity="0" /><stop offset="1" stopColor="#ffce6e" stopOpacity=".55" /></linearGradient>
    <linearGradient id="or" x2="0" y2="1"><stop stopColor="#ffe9b4" /><stop offset=".5" stopColor="#dca640" /><stop offset="1" stopColor="#9a6a1c" /></linearGradient>
    <linearGradient id="pierre" x2="1" y2="1"><stop stopColor="#ead9b4" /><stop offset=".5" stopColor="#cbb283" /><stop offset="1" stopColor="#a98d5b" /></linearGradient>
    <linearGradient id="nuit" x2="1" y2="1"><stop stopColor="#1b4638" /><stop offset=".5" stopColor="#0e2a21" /><stop offset="1" stopColor="#071611" /></linearGradient>
  </defs></svg>
)

const trait = (d: ReactNode) => () => <svg viewBox="0 0 24 24" aria-hidden="true">{d}</svg>
export const ICONES = {
  jour: trait(<path d={etoile(12, 12, 10.5)} />),
  priere: trait(<path d="M4 21V11c0-4 5-5.500 8-9 3 3.500 8 5 8 9v10zM9 21v-6c0-1.500 1.800-2 3-3.500 1.200 1.500 3 2 3 3.500v6" />),
  coran: trait(<path d="M12 6C9.500 4 6 3.500 2.500 4v14c3.500-.5 7 0 9.500 2 2.500-2 6-2.500 9.500-2V4C18 3.500 14.500 4 12 6zM12 6v14" />),
  moi: trait(<><circle cx="12" cy="8" r="4.500" /><path d="M3.500 21c.8-4.500 4.200-6.500 8.500-6.500s7.700 2 8.500 6.500z" /></>),
  fermer: trait(<path d="M5 5l14 14M19 5L5 19" />),
  lire: trait(<path className="plein" d="M7 4l13 8-13 8z" />),
  arret: trait(<path className="plein" d="M6 4h4v16H6zM14 4h4v16h-4z" />),
}

/* Récitation verset par verset, depuis everyayah.com. Ce qui a été écouté reste sur le téléphone. */
export const RECITATEURS = { husary: { nom: 'Mahmoud Al-Husary', dossier: 'Husary_128kbps' }, alafasy: { nom: 'Mishary Alafasy', dossier: 'Alafasy_128kbps' } } as const
export type Recitateur = keyof typeof RECITATEURS
const CACHE = 'qurb-recitation-1'
const trois = (n: number) => String(n).padStart(3, '0')
export const adresse = (r: Recitateur, s: number, v: number) => `https://everyayah.com/data/${RECITATEURS[r].dossier}/${trois(s)}${trois(v)}.mp3`

const prets = new Map<string, string>()
const attente = new Map<string, Promise<void>>()

/** Ouvre ce qui est déjà gardé : la lecture pourra démarrer sans réseau, dès l'appui. */
export async function preparer(urls: string[]) {
  try {
    const c = await caches.open(CACHE)
    for (const u of urls) if (!prets.has(u)) { const r = await c.match(u); if (r) prets.set(u, URL.createObjectURL(await r.blob())) }
  } catch { /* cache refusé : la lecture en ligne suffit */ }
}
const garder = (u: string) => {
  if (prets.has(u) || attente.has(u)) return
  attente.set(u, (async () => {
    try { const r = await fetch(u); if (r.ok) { await (await caches.open(CACHE)).put(u, r.clone()); prets.set(u, URL.createObjectURL(await r.blob())) } } catch { /* retenté à la prochaine écoute */ }
    attente.delete(u)
  })())
}

let lecteur: HTMLAudioElement | undefined
let arreterPrecedent: (() => void) | undefined

/** Lit la suite. Rend une fonction d'arrêt. Une seule lecture à la fois. */
export function reciter(urls: string[], sur: { verset(i: number): void; fin(): void; erreur(): void }): () => void {
  arreterPrecedent?.()
  const a = (lecteur ??= new Audio())
  let i = 0, actif = true, garde: ReturnType<typeof setTimeout> | undefined
  const arreter = () => { if (!actif) return; actif = false; clearTimeout(garde); a.onended = a.onerror = a.onplaying = a.onwaiting = a.onpause = null; a.pause(); arreterPrecedent = undefined; sur.fin() }
  const echec = () => { if (actif) { arreter(); sur.erreur() } }
  const veiller = () => { clearTimeout(garde); garde = setTimeout(echec, 12_000) }
  const jouer = () => {
    const u = urls[i]!
    if (!prets.has(u) && !navigator.onLine) return echec()
    sur.verset(i)
    /* Certains téléphones attendent sans rien dire quand le réseau manque. */
    veiller()
    a.src = prets.get(u) ?? u
    a.play().catch((e: unknown) => { if (!(e instanceof DOMException && e.name === 'AbortError')) echec() })
    garder(u)
  }
  a.onended = () => { if (++i < urls.length) jouer(); else arreter() }
  a.onerror = echec
  a.onplaying = () => clearTimeout(garde)
  a.onwaiting = veiller
  /* Un appel ou un casque débranché met en pause sans nous demander. La fin d'un verset aussi, mais elle a sa suite. */
  a.onpause = () => { if (!a.ended) arreter() }
  arreterPrecedent = arreter
  jouer()
  return arreter
}

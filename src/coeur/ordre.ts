/** Un ordre mélangé, toujours le même pour une même longueur, et qui ne commence jamais par la bonne étape. */
export function melanger(n: number): number[] {
  const o = Array.from({ length: n }, (_, i) => i)
  let g = n * 7919
  for (let i = n - 1; i > 0; i--) { g = (Math.imul(g, 1103515245) + 12345) >>> 0; const j = (g >>> 16) % (i + 1); [o[i], o[j]] = [o[j]!, o[i]!] }
  return n > 1 && o[0] === 0 ? [...o.slice(1), 0] : o
}

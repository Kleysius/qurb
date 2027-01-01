export interface Sourate { n: number; nom: string; ar: string; sens: string; versets: number }
export const SOURATES: Sourate[] = [
  { n: 1, nom: 'Al-Fatiha', ar: 'الفاتحة', sens: "L'ouverture", versets: 7 },
  { n: 112, nom: 'Al-Ikhlas', ar: 'الإخلاص', sens: "Sur l'unicité d'Allah", versets: 4 },
  { n: 113, nom: 'Al-Falaq', ar: 'الفلق', sens: "L'aube", versets: 5 },
]
export const sourate = (n: number) => SOURATES.find((s) => s.n === n)!

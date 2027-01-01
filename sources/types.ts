export interface Verset { s: number; v: number; ar: string; fr: string; notes: string; explication: string }
export interface Hadith { id: string; titre: string; ar: string; fr: string; attribution: string; degre: string; explication: string; enseignements?: string[] }
export interface Coran { versions: { traduction: string; explication: string }; versets: Record<string, Verset> }

/** Petits utilitaires d'aléatoire (générateur reproductible + tirages courants) */

/** mulberry32 : générateur pseudo-aléatoire rapide et reproductible à partir d'une graine */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const randInt = (rand: () => number, min: number, max: number) =>
  min + Math.floor(rand() * (max - min + 1))

export const pick = <T,>(rand: () => number, items: readonly T[]): T =>
  items[Math.floor(rand() * items.length)]

/** Mélange de Fisher-Yates (renvoie une copie) */
export function shuffle<T>(items: readonly T[], rand: () => number = Math.random): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/**
 * Tirage pondéré sans remise : chaque élément a un poids (plus il est lourd,
 * plus il a de chances de sortir tôt). Méthode d'Efraimidis-Spirakis.
 */
export function weightedSample<T>(items: readonly T[], weight: (item: T) => number, count: number): T[] {
  return items
    .map((item) => ({ item, key: Math.pow(Math.random(), 1 / Math.max(weight(item), 0.0001)) }))
    .sort((a, b) => b.key - a.key)
    .slice(0, count)
    .map((x) => x.item)
}

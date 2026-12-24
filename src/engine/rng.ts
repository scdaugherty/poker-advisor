export type Rng = () => number

/** Mulberry32: tiny deterministic PRNG for seeded Monte Carlo tests. */
export function mulberry32(seed: number): Rng {
  let t = seed >>> 0
  return () => {
    t += 0x6d2b79f5
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r)
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

export function createRng(seed?: number): Rng {
  return seed === undefined ? Math.random : mulberry32(seed)
}

/** Partial Fisher-Yates: draw `count` unique items from a copy of `items`. */
export function drawCards<T>(items: T[], count: number, rng: Rng): T[] {
  const pool = items.slice()
  const drawn: T[] = []
  for (let i = 0; i < count; i += 1) {
    const j = i + Math.floor(rng() * (pool.length - i))
    const tmp = pool[i]
    pool[i] = pool[j]
    pool[j] = tmp
    drawn.push(pool[i])
  }
  return drawn
}

import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const FORBIDDEN = [
  ['webkit', 'Speech', 'Recognition'].join(''),
  ['Speech', 'Recognition'].join(''),
  ['speech', 'Synthesis'].join(''),
  ['get', 'User', 'Media'].join(''),
  ['media', 'Devices'].join(''),
  ['micro', 'phone'].join(''),
]

function walk(dir: string, files: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry === 'dist' || entry === '.git') continue
    const path = join(dir, entry)
    if (statSync(path).isDirectory()) walk(path, files)
    else if (/\.(ts|tsx|js|jsx|html|css|json|webmanifest|md)$/.test(entry)) files.push(path)
  }
  return files
}

describe('silent table constraint', () => {
  it('contains no speech, voice, or input-capture APIs', () => {
    const files = walk(join(process.cwd(), 'src')).concat([
      join(process.cwd(), 'index.html'),
      join(process.cwd(), 'vite.config.ts'),
    ])
    const hits: string[] = []
    for (const file of files) {
      const text = readFileSync(file, 'utf8')
      for (const token of FORBIDDEN) {
        if (text.includes(token)) hits.push(`${file}: ${token}`)
      }
    }
    expect(hits).toEqual([])
  })
})

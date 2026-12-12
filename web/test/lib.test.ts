import { describe, expect, it } from 'vitest'
import { EXAMPLES, analyze } from '@kiln/core'
import { changedLines } from '../src/lib/diff.ts'
import { buildPrompt, citations } from '../src/lib/explain.ts'

const node = EXAMPLES.find((e) => e.id === 'node')!.inputs

describe('explain', () => {
  it('sends the steps and findings but not the file list', () => {
    const p = buildPrompt(analyze(node))
    expect(p).toContain('line 7: COPY . . -> rebuilt')
    expect(p).toContain('F1 (high')
    expect(p).not.toContain('src/lib/money.ts')
    expect(p).not.toContain('node_modules/express')
  })

  it('separates real citations from made-up ones', () => {
    expect(citations('See [F2] and F40.', 7)).toEqual({ known: [2], unknown: [40] })
  })
})

describe('the corrected files', () => {
  it('marks the inserted manifest lines as new', () => {
    const r = analyze(node)
    const lines = r.suggestion.dockerfile.split('\n')
    const changed = changedLines(node.dockerfile, r.suggestion.dockerfile)
    expect(changed[lines.indexOf('COPY package.json package-lock.json ./')]).toBe(true)
    expect(changed[lines.indexOf('WORKDIR /app')]).toBe(false)
  })
})

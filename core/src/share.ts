// A shared link carries the inputs in the URL fragment, compressed. Browsers never send the
// fragment to a server, so the Dockerfile and file list go only to whoever opens the link.

import type { Inputs } from './report.ts'

export const SHARE_LIMIT = 8_000

const b64url = (bytes: Uint8Array) => {
  let s = ''
  for (const b of bytes) s += String.fromCharCode(b)
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
const unb64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  return new Uint8Array(await new Response(new Blob([bytes as BlobPart]).stream().pipeThrough(stream)).arrayBuffer())
}

export async function toFragment(inputs: Inputs): Promise<string> {
  const packed = b64url(await pipe(new TextEncoder().encode(JSON.stringify(inputs)), new CompressionStream('deflate-raw')))
  if (packed.length > SHARE_LIMIT) throw new Error(`This makes a link of ${packed.length} characters; links stop at ${SHARE_LIMIT}. Trim the file list to the paths that matter.`)
  return `k=${packed}`
}

export async function fromFragment(hash: string): Promise<Inputs | null> {
  const m = /^#?k=([A-Za-z0-9_-]+)$/.exec(hash)
  if (!m) return null
  try {
    const bytes = await pipe(unb64url(m[1]!), new DecompressionStream('deflate-raw'))
    if (bytes.length > 600_000) return null
    const v = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
    const str = (x: unknown) => typeof x === 'string'
    if (!v || !str(v.dockerfile) || !str(v.dockerignore) || !str(v.files) || !str(v.changed) || typeof v.git !== 'boolean') return null
    return { dockerfile: v.dockerfile, dockerignore: v.dockerignore, files: v.files, changed: v.changed, git: v.git }
  } catch {
    return null
  }
}

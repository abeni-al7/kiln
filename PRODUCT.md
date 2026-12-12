# Product

<!-- impeccable:product-schema 1 -->

> Inferred from the owner's brief ("use the default choices"; the owner is away and asked for the work to continue without them); no interview was run. Facts marked (inferred) are open to correction.

## Platform

web

## Stack

delegated: a TypeScript core package (Dockerfile reader, .dockerignore matching, a replay of BuildKit's cache rules across stages, time estimates per step, findings, and a suggested Dockerfile and .dockerignore) that runs in the browser, in a Node CLI and in tests. React + Vite frontend, static, no backend: a shared link carries the inputs compressed in the URL fragment. Gemini is called from the browser with the user's own key.

## Users

Engineers who own a service's Dockerfile and platform engineers looking at slow CI builds. They know Docker; they have not traced cache keys by hand and cannot see from a build log why a layer rebuilt. (inferred)

## Product Purpose

Kiln replays a Docker build for one change: given the Dockerfile, the project's file list, the .dockerignore and the files a commit touched, it shows which steps BuildKit reuses and which rerun, the step that broke the cache and the file that broke it, and roughly how many seconds rerun. It flags the patterns that waste the cache or leak into the image (the whole project copied before dependencies install, .git and node_modules in the context, apt-get update on its own, secrets in ARG or ENV, unpinned base images, root), writes a reordered Dockerfile and .dockerignore, and replays the same change on them. Success: in a minute the engineer sees why a one-line change reinstalls every dependency and has the Dockerfile that stops it.

## Positioning

Linters list rules a Dockerfile breaks. Kiln shows what a specific commit costs, step by step, and the same commit on the fixed file.

## Operating Context

A browser tab beside the repository or a CI run that took too long. Inputs are pasted: the Dockerfile, `git ls-files` output, the .dockerignore, `git diff --name-only`. In CI the same check runs as `kiln check Dockerfile --files files.txt --changed changed.txt`.

## Capabilities and Constraints

- Offline; runs no Docker and pulls no images.
- Seconds are estimates from what each step runs, shown as estimates; a `# kiln: 90s` comment overrides.
- Inputs never leave the tab unless shared (URL fragment) or explained (step text and findings; never the file list).
- Built-in examples are made-up projects.
- AI is optional and uses the user's own Gemini key.

## Evidence on Hand

No users or testimonials. Behaviour is fixed by tests: the first COPY that copies a changed file busts its stage; a stage the target does not need is skipped; COPY --from misses when that stage rebuilt; .git in the context busts the cache on every commit; the suggested Dockerfile for the Node example moves manifests and npm ci above the copy and replays at about a third of the time; the good Python example gets no findings and no changes.

## Product Principles

1. Show what this change costs, not a list of rules.
2. Point at the line and the file that broke the cache.
3. Replay the fix on the same change.
4. Call an estimate an estimate.

## Accessibility & Inclusion

WCAG 2.2 AA. Cached and rebuilt are told by words, never colour alone. Reduced motion respected. Keyboard reachable throughout.

# Kiln: spec

## Problem

A one-line change to a source file should rebuild one layer. In many Dockerfiles it reinstalls every dependency, because `COPY . .` sits above `npm ci`, or the build context sends `.git` and `node_modules` so every commit busts the cache. CI minutes and developer waiting go to rebuilding what did not change. The cause is invisible: the build log shows `CACHED` or not, not why.

## Users

Engineers who own a service's Dockerfile and platform engineers looking at slow CI. They know Docker; they have not traced cache keys by hand.

## What it does

1. Reads a Dockerfile: line continuations, comments, parser directives, multi-stage builds (`FROM … AS`, `COPY --from`), `ARG` before `FROM`, `RUN --mount`.
2. Reads the build context as a file list (the output of `git ls-files`, or `find . -type f`) and `.dockerignore`.
3. Replays a build for a change (a list of changed files): for each step, whether BuildKit reuses it, and why not. A `COPY`/`ADD` misses when any file it copies changed; every later step in the stage misses after the first miss; a stage the target does not need is skipped; `COPY --from` misses when that stage rebuilt.
4. Estimates seconds per step from what it runs (package installs, compilers, downloads), marked as estimates; a `# kiln: 90s` comment on the line overrides it.
5. Findings: the whole context copied before dependency install; files in the context that change every commit and are not ignored (`.git`, `node_modules`, build output); `apt-get update` in its own layer; package lists left in the image; `ADD` of local files or remote URLs; `FROM` without a tag or with `latest`; no `USER`; secrets in `ARG`/`ENV`; `curl | sh`.
6. Suggests a Dockerfile: dependency manifests copied before the install step, then the rest; `apt-get update` joined to its install with cleanup; a `.dockerignore` for the noisy paths. Replays the same change on it, side by side.
7. Shares by link (the inputs compressed in the URL fragment). Explains with Gemini on the user's own key; the file list is never sent, only step text and findings.

## Out of scope

Running Docker. Resolving base image digests. Exact timings.

## Success

On the example Node service, a change to `src/routes/orders.ts` shows `npm ci` rebuilding for about 70 of the 82 estimated seconds, the suggestion moves `package*.json` above it, and the replay rebuilds only the copy and the compile.

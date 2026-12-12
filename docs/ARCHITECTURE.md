# Architecture

Kiln is a static web page and a CLI around one TypeScript package. There is no server and no Docker: the cache rules are applied to the text of the Dockerfile and a list of paths.

## The pipeline

1. **Read.** `parseDockerfile` splits the file into stages and steps with their first and last line. It honours the `escape` parser directive, joins continuation lines (dropping comment lines inside them, as BuildKit does), reads heredoc bodies into the step, splits `--flag=value` options off the front, and reads `COPY`/`ADD` sources and destination in both forms. A `# kiln: 90s` comment sets the step's seconds. Unknown instructions and instructions before the first `FROM` become problems with lines.
2. **Context.** `parseIgnore` turns `.dockerignore` into rules. Patterns are matched like Docker's: `*` and `?` stay within a path segment, `**` spans segments, a pattern that matches a directory covers everything under it, `!` re-includes, and the last matching rule wins. The context is the listed files minus ignored ones. When the folder is a git checkout and `.git` is not ignored, four files under `.git` that every commit rewrites are added to the context and to the change.
3. **Replay.** `replay` walks the stages that the target needs (through `FROM <stage>`, `COPY --from` and `RUN --mount=from=`). A `COPY`/`ADD` misses when any file it copies is in the change. A `COPY --from` misses when that stage rebuilt. After the first miss in a stage, every later step misses. Steps in stages the target does not need are skipped. Each step carries the reason it reran.
4. **Time.** `cost` estimates seconds from the commands in a `RUN`, summed over `&&`-chained parts: package installs, compilers, downloads, with a small default. `go build` without an earlier `go mod download` in the stage is charged for the download as well. The numbers are only for comparing two builds of the same change.
5. **Findings.** `findings` checks the parsed file and the context: an install that needs only manifests running after the whole project is copied, noisy or secret paths in the context of a whole-project copy, `apt-get update` alone, lists not removed, `ADD` misuse, untagged base images, secret-looking names in `ARG`/`ENV`, `curl | sh`, and the final stage's user.
6. **Suggestion.** `suggest` rebuilds the file from its original lines, chunk by chunk (a step and the comments above it). It joins a lone `apt-get update` to the install that follows and adds list cleanup. It inserts `COPY <manifests> <dest>` and the install command above the whole-project copy; if the install was chained with other commands (`npm ci && npm run build`), only the install moves. It adds the noisy paths that are present to `.dockerignore`. The suggestion is parsed and replayed on the same change.

## The web app

React with Vite. The four inputs are re-read on every keystroke through `useDeferredValue`. The tickets render both replays. The corrected files show new lines from a line-level longest-common-subsequence diff.

Share compresses the inputs as JSON with `CompressionStream('deflate-raw')` into the URL fragment. Links over 8,000 characters are refused with a message, and a decoded link is checked for shape before use.

Explain calls Gemini from the browser with the user's key. The prompt has each step's text, whether it reran and why, the estimates and the findings. It does not include the file list, although a changed path appears where a step copies it.

## Security of the page itself

`vercel.json` sets a Content-Security-Policy that allows scripts, styles and fonts from the site only, and connections to the site and the Gemini API. It also sets `frame-ancestors 'none'`, `base-uri 'none'` and `object-src 'none'`. Pasted text is rendered as React text, never as HTML.

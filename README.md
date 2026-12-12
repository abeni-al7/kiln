# Kiln

See which Docker layers one change rebuilds.

Paste a Dockerfile, the project's files (`git ls-files`), the `.dockerignore` and the files a commit changes. Kiln replays the build with BuildKit's cache rules. It shows which steps are reused, the first one that is not and the file that broke it, everything that reruns after it, and roughly how many seconds that is. Stages the target does not need are skipped, and `COPY --from` reruns when its stage did.

It flags what wastes the cache or leaks into the image:
- the whole project copied before dependencies install;
- `.git`, `node_modules`, build output or `.env` files sent in the context;
- `apt-get update` in its own layer;
- package lists left behind;
- secrets in `ARG` or `ENV`;
- base images without a tag;
- `ADD` of URLs without a checksum;
- `curl | sh`;
- running as root.

Then it writes a corrected Dockerfile and `.dockerignore` and replays the same change on them, side by side.

The page is drawn as a kitchen's ticket rail. Each build is a ticket, with steps held from the prep or fired again, a stamp where the prep was lost, and the fire time at the foot.

**Live:** https://kiln-docker.vercel.app (open an example, or paste your own; nothing leaves the tab)

![Kiln on a Node API](docs/media/kiln-demo.gif)

## Examples

| Project | What Kiln finds |
| --- | --- |
| A Node API | `COPY . .` comes before `npm ci && npm run build`, and with no `.dockerignore` the `.git` folder is copied too, so every commit reruns the install (about 66 of 99 estimated seconds). The correction copies `package.json` and `package-lock.json` first, installs, then copies the rest and builds, and ignores `.git`, `node_modules`, `dist` and `.env`. The same change then costs about 21 seconds. `NPM_TOKEN` is a build argument, so it ends up in the image history. |
| A Go service, two stages | `go build` downloads every module after any source change; the correction adds `COPY go.mod go.sum` and `go mod download` above the copy (about 47 seconds down to 27). |
| A Django app, done right | Requirements install before the code is copied and `.git` is ignored. A view change reruns three seconds of work, and Kiln has nothing to correct. |

## Use it

In the browser, paste the four inputs or open an example. The change has presets (one source file, the lockfile, the README), so you can see what each costs. Put a `# kiln: 90s` line above a step to replace its estimate with your own timing. Share makes a link with the inputs compressed into the part after `#`, which browsers never send to a server. Explain asks Gemini with your own key and sends the steps and findings, never the file list.

In CI:

```sh
git ls-files > files.txt
git diff --name-only origin/main... > changed.txt
npx tsx core/src/cli.ts check Dockerfile --files files.txt --changed changed.txt --fail-on high
npx tsx core/src/cli.ts check Dockerfile --files files.txt --format dockerfile > Dockerfile.suggested
```

## How it works

`core/` is a TypeScript package that runs the same in the browser, the CLI and the tests.

- `dockerfile.ts` reads the Dockerfile the way BuildKit's parser does for what matters to the cache: continuations, comments inside them, heredocs, flags, and the JSON and shell forms of `COPY`.
- `context.ts` applies `.dockerignore` with Docker's matching rules.
- `build.ts` replays the cache.
- `timing.ts` estimates seconds from the commands a step runs.
- `findings.ts` and `suggest.ts` find the problems and edit the original lines, so comments survive.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and the decision records in [docs/adr](docs/adr).

## Develop

```sh
npm install
npm test --workspaces           # core and web tests
npm run dev -w web              # http://localhost:5230
```

## Limits

Kiln does not run Docker. Seconds are estimates for comparing two builds of the same change, not predictions. It does not know what `RUN` steps read from the network, so a step that downloads something is reused until its line or an earlier step changes, which is what BuildKit does too. Cache mounts and remote cache sources (`--cache-from`) are not modelled.

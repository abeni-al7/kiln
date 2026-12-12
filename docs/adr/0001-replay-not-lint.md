# 1. Replay a change instead of listing rules

"Copy the lockfile before the source" is in every Docker guide, and people still ship `COPY . .` above `npm ci`, because nothing shows them what it costs on their own project.

Kiln takes the files a real commit changed and replays the build: which step lost the cache, because of which file, and what reran after it. Findings are still listed, but the page leads with the cost of this change and the same change on the corrected file. The replay needs the file list, which people can produce with one command, and Kiln works without it (a `COPY . .` with an empty list copies nothing and misses only through `.git`).

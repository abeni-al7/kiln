# 2. Treat .git as changed on every commit

`git ls-files` does not list `.git`, but a build from a checkout sends it unless `.dockerignore` excludes it. Its index and refs change on every commit, so a `COPY . .` misses every time whatever the commit touched. This is one of the most common reasons a cache never hits, and it is invisible in the file list.

So a checkbox (on by default) says the folder is a git checkout. When it is on and `.git` is not ignored, four `.git` files are added to the context and to every change. Turning it off models a context from an archive or a CI step that strips `.git`.

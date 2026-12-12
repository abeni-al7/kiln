// Example projects with made-up names. Each is a common shape of Dockerfile.

import type { Inputs } from './report.ts'

export interface Example {
  id: string
  title: string
  story: string
  inputs: Inputs
}

const node = `FROM node:latest

RUN apt-get update
RUN apt-get install -y --no-install-recommends python3 make g++

WORKDIR /app
COPY . .
RUN npm ci && npm run build

ENV NODE_ENV=production
ARG NPM_TOKEN
EXPOSE 3000
CMD ["node", "dist/server.js"]
`

const nodeFiles = `.env
.eslintrc.json
README.md
package.json
package-lock.json
tsconfig.json
src/server.ts
src/db.ts
src/routes/orders.ts
src/routes/users.ts
src/routes/health.ts
src/lib/money.ts
src/lib/log.ts
test/orders.test.ts
node_modules/express/package.json
node_modules/express/index.js
node_modules/pg/package.json
node_modules/pg/lib/index.js
dist/server.js
dist/routes/orders.js
`

const goApp = `# syntax=docker/dockerfile:1
FROM golang:1.23 AS build
WORKDIR /src
COPY . .
RUN CGO_ENABLED=0 go build -o /out/ledger ./cmd/ledger

FROM gcr.io/distroless/static-debian12
COPY --from=build /out/ledger /ledger
USER nonroot
ENTRYPOINT ["/ledger"]
`

const goFiles = `go.mod
go.sum
README.md
cmd/ledger/main.go
internal/ledger/entries.go
internal/ledger/balance.go
internal/store/postgres.go
internal/api/routes.go
docs/design.md
`

const py = `FROM python:3.12-slim
WORKDIR /srv
COPY requirements.txt .
# kiln: 75s
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN useradd --uid 10001 app
USER app
CMD ["gunicorn", "billing.wsgi", "--bind", "0.0.0.0:8000"]
`

const pyFiles = `requirements.txt
README.md
manage.py
billing/__init__.py
billing/settings.py
billing/wsgi.py
billing/invoices/models.py
billing/invoices/views.py
billing/invoices/tasks.py
`

export const EXAMPLES: Example[] = [
  {
    id: 'node',
    title: 'A Node API',
    story: 'Copies the whole project before npm ci, splits apt-get update from the install, and has no .dockerignore.',
    inputs: { dockerfile: node, dockerignore: '', files: nodeFiles, changed: 'src/routes/orders.ts\n', git: true },
  },
  {
    id: 'go',
    title: 'A Go service, two stages',
    story: 'Builds in a golang stage and ships a distroless image; modules are downloaded inside go build.',
    inputs: { dockerfile: goApp, dockerignore: '.git\n', files: goFiles, changed: 'internal/ledger/balance.go\n', git: true },
  },
  {
    id: 'python',
    title: 'A Django app, done right',
    story: 'Requirements are installed before the code is copied, .git is ignored and the app runs as its own user.',
    inputs: { dockerfile: py, dockerignore: '.git\n__pycache__\n*.pyc\n', files: pyFiles, changed: 'billing/invoices/views.py\n', git: true },
  },
]

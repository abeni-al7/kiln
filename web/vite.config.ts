import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Everything runs in the page; there is no backend. A shared link carries the
// workflows in the URL fragment.
export default defineConfig({
  plugins: [react()],
  server: { port: 5230, watch: { ignored: ['!**/core/src/**'] }, fs: { allow: ['..'] } },
  build: { outDir: 'dist', emptyOutDir: true, sourcemap: false },
  test: { environment: 'node', include: ['test/**/*.test.ts'] },
})

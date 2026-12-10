import { defineConfig, loadEnv } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { nitro } from 'nitro/vite'
import { readFileSync } from 'node:fs'
import type { Plugin } from 'vite'

/** `import x from 'file?base64'` gives the file as a base64 string, bundled in (used for the share image's WASM and fonts). */
const base64: Plugin = {
  name: 'base64-import',
  enforce: 'pre',
  load(id) {
    if (!id.endsWith('?base64')) return null
    return `export default ${JSON.stringify(readFileSync(id.slice(0, -'?base64'.length)).toString('base64'))}`
  },
}

export default defineConfig(({ mode }) => {
  // Make .env values available to server code as process.env (Vercel sets them for real in production).
  Object.assign(process.env, { ...loadEnv(mode, process.cwd(), ''), ...process.env })
  return {
    resolve: { tsconfigPaths: true },
    server: { port: 3000 },
    // Nitro picks the Vercel preset automatically when built on Vercel.
    plugins: [base64, tailwindcss(), tanstackStart(), nitro(), viteReact()],
  }
})

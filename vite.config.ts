/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'
// @ts-expect-error plain ESM helper shared with the post-build script
import { resolveSiteUrl } from './scripts/site-url.mjs'

export default defineConfig(({ mode }) => {
  const env = { ...process.env, ...loadEnv(mode, process.cwd(), 'VITE_') }
  return {
    plugins: [react(), tailwindcss()],
    resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
    define: { 'import.meta.env.VITE_SITE_URL': JSON.stringify(resolveSiteUrl(env)) },
    test: { environment: 'node', include: ['src/**/*.test.ts'] },
  }
})

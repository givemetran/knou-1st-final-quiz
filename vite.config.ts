import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import os from 'os'
import path from 'path'

const DIST_PATH = path.join(os.homedir(), 'bangtong-dist')

export default defineConfig({
  root: 'client',
  plugins: [react()],
  resolve: { extensions: ['.tsx', '.ts', '.jsx', '.js'] },
  build: {
    outDir: DIST_PATH,
    emptyOutDir: true,
  },
  server: {
    proxy: {
      '/api': 'http://localhost:3001',
      '/images': 'http://localhost:3001',
    },
  },
})

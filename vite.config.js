import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import saveFile from './server/saveFile.js'

// base './' lets the built app run from any folder or host.
export default defineConfig({
  base: './',
  plugins: [react(), saveFile()],
})

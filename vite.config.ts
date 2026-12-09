import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { defineConfig } from 'vite'

// SINGLE=1 builds one self-contained index.html (used for quick sharing / preview).
// A normal `npm run build` produces the standard dist/ folder for Vercel.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), ...(process.env.SINGLE ? [viteSingleFile()] : [])],
})

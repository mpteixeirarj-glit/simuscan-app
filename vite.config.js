import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'
import fs from 'node:fs'
import path from 'node:path'

const RAIZ = fileURLToPath(new URL('.', import.meta.url))
const TIPOS = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.gif': 'image/gif', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.webm': 'video/webm' }

// No deploy, imagens/ e sons/ da raiz são copiadas por cima de public/. No `npm run dev`, servimos
// essas pastas primeiro para o ambiente local mostrar os mesmos arquivos do site publicado.
function midiaDaRaiz() {
  return {
    name: 'simuscan-midia-da-raiz',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const m = /^\/simuscan-app\/(imagens|sons)\/([^?#]+)/.exec(req.url || '')
        if (!m) return next()
        const pasta = path.join(RAIZ, m[1])
        const arquivo = path.resolve(pasta, decodeURIComponent(m[2]))
        if (!arquivo.startsWith(pasta + path.sep) || !fs.existsSync(arquivo) || !fs.statSync(arquivo).isFile()) return next()
        res.setHeader('Content-Type', TIPOS[path.extname(arquivo).toLowerCase()] || 'application/octet-stream')
        fs.createReadStream(arquivo).pipe(res)
      })
    }
  }
}

export default defineConfig({
  plugins: [vue(), midiaDaRaiz()],
  base: '/simuscan-app/',
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  }
})

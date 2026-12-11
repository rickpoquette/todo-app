// A tiny addition to the local server: it keeps Owen's progress in a file
// on this computer, so it survives clearing the browser or switching to a
// different one. Only the local server has this; a hosted copy of the app
// simply falls back to saving in the browser.

import fs from 'node:fs'
import path from 'node:path'

const MAX_BYTES = 1024 * 1024

export default function saveFile({ file = 'data/progress.json' } = {}) {
  const target = path.resolve(file)

  const handler = (req, res, next) => {
    if (req.url.split('?')[0] !== '/api/state') return next()
    res.setHeader('Cache-Control', 'no-store')

    if (req.method === 'GET') {
      fs.readFile(target, 'utf8', (err, text) => {
        if (err) {
          res.statusCode = err.code === 'ENOENT' ? 204 : 500
          return res.end()
        }
        res.setHeader('Content-Type', 'application/json')
        res.end(text)
      })
      return
    }

    if (req.method === 'PUT') {
      let body = ''
      let tooBig = false
      req.setEncoding('utf8')
      req.on('data', (chunk) => {
        body += chunk
        if (body.length > MAX_BYTES) tooBig = true
      })
      req.on('end', () => {
        try {
          if (tooBig) throw new Error('too big')
          const state = JSON.parse(body)
          if (!state || typeof state !== 'object' || typeof state.progress !== 'object') {
            throw new Error('not a save')
          }
          fs.mkdirSync(path.dirname(target), { recursive: true })
          // Keep the previous save beside the new one, then swap the new
          // one in whole so a crash never leaves half a file.
          if (fs.existsSync(target)) fs.copyFileSync(target, `${target}.bak`)
          fs.writeFileSync(`${target}.tmp`, JSON.stringify(state, null, 2))
          fs.renameSync(`${target}.tmp`, target)
          res.statusCode = 204
        } catch {
          res.statusCode = 400
        }
        res.end()
      })
      return
    }

    res.statusCode = 405
    res.end()
  }

  return {
    name: 'owen-save-file',
    configureServer: (server) => void server.middlewares.use(handler),
    configurePreviewServer: (server) => void server.middlewares.use(handler),
  }
}

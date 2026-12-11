// A tiny addition to the local server: it keeps Owen's progress in a file
// on this computer, so it survives clearing the browser or switching to a
// different one. Only the local server has this; a hosted copy of the app
// simply falls back to saving in the browser.

import fs from 'node:fs'
import path from 'node:path'

const MAX_BYTES = 1024 * 1024
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]'])

const isObject = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v)
const hostName = (req) => String(req.headers.host || '').replace(/:\d+$/, '')

function readSave(target) {
  try {
    const save = JSON.parse(fs.readFileSync(target, 'utf8'))
    return isObject(save) ? save : null
  } catch {
    return null
  }
}

/** Keep one copy of the save as it was at the start of each day. */
function backUpOncePerDay(target) {
  const backup = `${target}.bak`
  const today = new Date().toDateString()
  const backedUpToday = fs.existsSync(backup) && fs.statSync(backup).mtime.toDateString() === today
  if (!backedUpToday && fs.existsSync(target)) fs.copyFileSync(target, backup)
}

export default function saveFile({ file = 'data/progress.json' } = {}) {
  const target = path.resolve(file)

  const handler = (req, res, next) => {
    if (req.url.split('?')[0] !== '/api/state') return next()
    // Only this computer may read or change the save, even if a web page
    // elsewhere manages to point a hostname at the local server.
    if (!LOCAL_HOSTS.has(hostName(req))) {
      res.statusCode = 403
      return res.end()
    }
    res.setHeader('Cache-Control', 'no-store')

    if (req.method === 'GET') {
      // ?backup=1 asks for the copy kept from the start of the day.
      const wanted = /[?&]backup=1/.test(req.url) ? `${target}.bak` : target
      fs.readFile(wanted, 'utf8', (err, text) => {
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
        if (tooBig) return
        body += chunk
        if (body.length > MAX_BYTES) {
          tooBig = true
          body = ''
        }
      })
      req.on('end', () => {
        try {
          if (tooBig) throw new Error('too big')
          const { basedOn = 0, ...state } = JSON.parse(body)
          if (!isObject(state.progress)) throw new Error('not a save')

          // Another tab may have saved since this one last looked. Hand
          // the newer save back so the tab can fold it in and try again,
          // instead of letting an old tab wipe out new progress.
          const current = readSave(target)
          if (current && (Number(current.savedAt) || 0) > (Number(basedOn) || 0)) {
            res.statusCode = 409
            res.setHeader('Content-Type', 'application/json')
            return res.end(JSON.stringify(current))
          }

          fs.mkdirSync(path.dirname(target), { recursive: true })
          backUpOncePerDay(target)
          // Swap the new save in whole so a crash never leaves half a file.
          fs.writeFileSync(`${target}.tmp`, JSON.stringify(state, null, 2))
          fs.renameSync(`${target}.tmp`, target)
          res.statusCode = 204
          res.end()
        } catch {
          res.statusCode = 400
          res.end()
        }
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

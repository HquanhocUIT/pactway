import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
for (const [i, id] of ['a', 'b', 'c', 'd'].entries()) {
  const base = 'dist/' + id + '/'
  const { headers } = JSON.parse(fs.readFileSync(base + 'vercel.json'))
    .headers[0]
  http
    .createServer((req, res) => {
      const file =
        new URL(req.url, 'http://localhost').pathname.slice(1) || 'index.html'
      if (
        !/^[\w.\/-]+$/.test(file) ||
        file.includes('..') ||
        file.split('/').some((part) => part.startsWith('.')) ||
        !fs.statSync(base + file, { throwIfNoEntry: false })?.isFile()
      ) {
        res.writeHead(404)
        return res.end()
      }
      for (const { key, value } of headers) res.setHeader(key, value)
      res.setHeader(
        'Content-Type',
        {
          '.html': 'text/html; charset=utf-8',
          '.css': 'text/css',
          '.json': 'application/json',
          '.js': 'text/javascript',
          '.mjs': 'text/javascript',
          '.woff2': 'font/woff2',
          '.svg': 'image/svg+xml',
        }[path.extname(file)] || 'text/plain',
      )
      fs.createReadStream(base + file).pipe(res)
    })
    .listen(4170 + i, '127.0.0.1', () =>
      console.log('http://127.0.0.1:' + (4170 + i)),
    )
}

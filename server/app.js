import express from 'express'
import fetch from 'node-fetch'
import apicache from 'apicache'
import cheerio from 'cheerio'
import { getParties } from './valnatt.js'
import staticGzip from 'express-static-gzip'
import { readFileSync } from 'node:fs'

const app = express()
const cache = apicache.middleware

// Version för besiktning efter driftsättning. Filen skrivs vid bygget av imagen.
let version = { version: 'okand' }
try {
  version = JSON.parse(readFileSync('version.json', 'utf8'))
} catch {
  // Lokal körning utan bygge: ingen fil.
}

// Hälsokontroll och version. Ligger först så att de inte berörs av
// omdirigeringen till www eller av cachen för statiska filer.
app.get('/healthz', (req, res) => res.type('text/plain').send('ok\n'))
app.get('/version.json', (req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  res.json(version)
})

// Redirect apex -> www (www är den kanoniska adressen)
app.use((req, res, next) => {
  if (req.headers.host === 'mandatkollen.se') {
    return res.redirect(301, 'https://www.mandatkollen.se' + req.url)
  }
  next()
})

// Serve static assets
app.use(
  staticGzip('dist', {
    enableBrotli: true,
    orderPreference: ['br', 'gz'],
    serveStatic: {
      maxAge: '30d',
      setHeaders: (res, path) => {
        res.setHeader('Cache-Control', 'public, max-age=31536000')
      },
    },
  })
)
app.use('/images', staticGzip('images'))
app.use('/.well-known/', staticGzip('.well-known'))

app.get('/valnatt', cache('1 minute'), (req, res) => {
  getParties(req.query.year).then((valnatt) => {
    console.log('valnatt', valnatt)
    const parties = valnatt.parties.reduce(
      (parties, { percentage, abbreviation }) =>
        Object.assign(parties, { [abbreviation]: percentage || 0 }),
      {}
    )
    res.json({
      parties,
      date: valnatt.date,
      valdatum: valnatt.valdatum,
      totalVotes: valnatt.totalVotes,
      countPercentage: valnatt.countPercentage,
      year: valnatt.year,
      final: valnatt.final,
    })
  }).catch((err) => {
    console.error('valnatt error', err)
    res.status(500).json({ error: 'Could not fetch valnatt data' })
  })
})

app.get('/polls', cache('12 hours'), (req, res) => {
  fetch(`http://pollofpolls.se`, {
    headers: {
      // chrome headers
      'User-Agent': 'Mandatkollen.se',
    },
  })
    .then((res) => res.text())
    .then((text) => {
      return cheerio.load(text)
    })
    .then(($) => {
      return $('table.csvtohtml tbody')
        .find('tr')
        .map(function () {
          return [
            $(this)
              .find('td')
              .map(function () {
                return $(this).text()
              })
              .get(),
          ]
        })
        .get()
    })
    .then((table) =>
      table.map(([institute, M, L, C, KD, S, V, MP, SD, FI, Ö, date]) => ({
        institute,
        dates: date,
        parties: { M, L, C, KD, S, V, MP, SD, FI, Ö },
      }))
    )
    .then((institutes) => res.json(institutes))
    .catch((err) => res.status(500).json(err))
})

export default app

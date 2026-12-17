const fs = require('node:fs')
const path = require('node:path')
const esbuild = require('esbuild')
const old = path.resolve(__dirname, '../outputs/Rostam-source')
const read = (f) => fs.readFileSync(f, 'utf8')
const base64 = (f) => fs.readFileSync(f).toString('base64')
const source = (f) => read(path.join(old, f))
const slice = (file, from, to) => {
  const s = source(file),
    i = s.indexOf(from),
    j = to ? s.indexOf(to, i) : s.length
  if (i < 0 || j < i) throw Error('Missing shared section ' + file)
  return s.slice(i, j)
}
process.chdir(old)
const clips = require(old + '/animation-pack.cjs')()
process.chdir(__dirname)
const atlas = {}
for (const id of ['hero', 'turn', 'reference', 'div', 'miniature', 'orchard', 'face', 'inlay', 'palace']) {
  const file = ['orchard', 'face', 'inlay', 'palace'].includes(id)
    ? 'paint/' + id + '.webp'
    : old + '/' + id + '.webp'
  atlas[id] = 'data:image/webp;base64,' + base64(file)
}
const bank = { data: base64(old + '/bank.mp3'), samples: JSON.parse(source('bank.json')) }
const code = [
  "import * as T from 'three'",
  'const ' + slice('init.js', 'pi=Math.PI', 'let c=ctx'),
  slice('init.js', 'function curve', '// Atlas pieces'),
  source('combat-settings.js'),
  clips,
  slice('rig.js', 'const by=', '// The clip browser'),
  slice('rig.js', 'const attacks=', 'const reverse='),
  slice('rig.js', 'function sampleStroke', '// Canonical'),
  slice('skeleton.js', 'const xyz=', 'function solveHero'),
  slice('skeleton.js', 'const bendTracks=', '// Drive the Deev'),
  source('audio.js')
    .replace('SOUNDBANK', JSON.stringify(bank))
    .replace('((boss?div:hero).x-800)/1450', 'cameraPan(boss?div:hero)'),
  'const plates=' + JSON.stringify(atlas),
  ...['studio', 'landscape', 'models', 'motion', 'combat', 'pigments', 'hud', 'play'].map((k) =>
    read(k + '.js')
  )
].join('\n')
const js = esbuild.buildSync({
  stdin: { contents: code, resolveDir: __dirname },
  bundle: true,
  write: false,
  minify: true,
  target: 'es2021',
  legalComments: 'none',
  format: 'iife'
}).outputFiles[0].text
const html = read('frame.html')
  .replace('CINZEL', base64(old + '/cinzel/files/cinzel-latin-700-normal.woff2'))
  .replace('GARAMOND', base64(old + '/garamond/files/cormorant-garamond-latin-600-normal.woff2'))
  .replace('CREDITS', () =>
    [read('node_modules/three/LICENSE'), source('cinzel/LICENSE'), source('garamond/LICENSE')].join('\n')
  )
  .replace('/*BUNDLE*/', () => js)
fs.writeFileSync('../outputs/Rostam-3D.html', html)
fs.writeFileSync('../docs/index.html', html)

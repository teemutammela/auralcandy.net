const fs = require('node:fs')
const path = require('node:path')
const sass = require('sass')
const uglify = require('uglify-js')
const chokidar = require('chokidar')

const jsDir = 'app/assets/javascripts'
const sassDir = 'app/assets/sass'
const bundle = ['vendor/bootstrap-5.3.8.js', 'search.js', 'player.js', 'lightbox.js']

function buildScripts () {
  const sources = bundle.map(name => fs.readFileSync(path.join(jsDir, name), 'utf8'))
  const result = uglify.minify(sources, { compress: true, mangle: false })
  if (result.error) throw result.error
  fs.writeFileSync('app/public/javascripts/scripts.min.js', result.code)
}

function buildStyles () {
  const result = sass.compile(path.join(sassDir, 'styles.scss'), { style: 'compressed' })
  fs.writeFileSync('app/public/stylesheets/styles.min.css', result.css)
}

if (process.argv.includes('--watch')) {
  chokidar.watch([jsDir, sassDir], { ignoreInitial: true })
    .on('ready', () => console.log('Watching JavaScript and Sass files'))
    .on('all', (event, filename) => {
      try {
        if (filename.endsWith('.js')) buildScripts()
        if (filename.endsWith('.scss')) buildStyles()
      } catch (error) {
        console.error(error.message)
      }
    })
} else {
  buildScripts()
  buildStyles()
}

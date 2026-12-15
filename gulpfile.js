const projectFolder = 'build'
const sourceFolder = 'app'

const path = {
  build: {
    html: `${projectFolder}/`,
    css: `${projectFolder}/styles/`,
    js: `${projectFolder}/js/`,
    img: `${projectFolder}/images/`,
    fonts: `${projectFolder}/fonts/`,
    json: `${projectFolder}/json/`,
  },
  src: {
    pug: `${sourceFolder}/*.pug`,
    scss: `${sourceFolder}/scss/app.scss`,
    js: `${sourceFolder}/js/**/*.js`,
    svg: `${sourceFolder}/images/**/*.svg`,
    raster: `${sourceFolder}/images/**/*.{jpg,jpeg,png,gif,ico}`,
    fonts: `${sourceFolder}/fonts/*.ttf`,
    json: `${sourceFolder}/json/*.json`,
  },
  watch: {
    pug: `${sourceFolder}/**/*.pug`,
    scss: `${sourceFolder}/**/*.scss`,
  },
  clean: `./${projectFolder}/`,
}

const { Buffer } = require('node:buffer')
const { env } = require('node:process')
const { Transform } = require('node:stream')
const { pipeline } = require('node:stream/promises')
const { src, dest, parallel, series, watch: watchSources } = require('gulp')
const gulpSass = require('gulp-sass')(require('sass'))
const browsersync = require('browser-sync').create()
const del = require('del')
const autoprefixer = require('gulp-autoprefixer')
const imagemin = require('gulp-imagemin')
const pug = require('gulp-pug')
const ttf2woff = require('gulp-ttf2woff')
const ttf2woff2 = require('gulp-ttf2woff2')

function buildImages(pattern, optimizer) {
  return src(pattern)
    .pipe(optimizer)
    .pipe(dest(path.build.img))
    .pipe(browsersync.stream())
}

function svgImages() {
  return buildImages(path.src.svg, imagemin([imagemin.svgo()]))
}

function rasterImages() {
  return buildImages(path.src.raster, imagemin())
}

const img = parallel(svgImages, rasterImages)

function pugToHtml() {
  return src(path.src.pug)
    .pipe(
      pug({
        pretty: true,
      }),
    )
    .pipe(dest(path.build.html))
    .pipe(browsersync.stream())
}

function buildFonts(converter) {
  return src(path.src.fonts).pipe(converter).pipe(dest(path.build.fonts))
}

function woffFonts() {
  return buildFonts(ttf2woff())
}

function woff2Fonts() {
  return buildFonts(ttf2woff2())
}

const fonts = parallel(woffFonts, woff2Fonts)

function scss2css() {
  return src(path.src.scss)
    .pipe(gulpSass())
    .pipe(autoprefixer())
    .pipe(dest(path.build.css))
    .pipe(browsersync.stream())
}

function js() {
  return src(path.src.js)
    .pipe(dest(path.build.js))
    .pipe(browsersync.stream())
}

function json() {
  const minifyFlights = new Transform({
    objectMode: true,
    transform(file, encoding, callback) {
      if (file.basename === 'flights.json') {
        try {
          const data = JSON.parse(file.contents.toString('utf8'))
          file.contents = Buffer.from(JSON.stringify(data))
        } catch (error) {
          callback(error)
          return
        }
      }

      callback(null, file)
    },
  })

  return pipeline(src(path.src.json), minifyFlights, dest(path.build.json).resume())
}

function clean() {
  return del(path.clean)
}

function watchFiles(done) {
  browsersync.init({
    server: {
      baseDir: `./${projectFolder}/`,
    },
    port: 3000,
    notify: false,
    open: env.BROWSERSYNC_OPEN !== 'false',
  }, done)

  watchSources(path.watch.pug, pugToHtml)
  watchSources(path.watch.scss, scss2css)
  watchSources(path.src.js, js)
  watchSources(path.src.json, json)
}

const build = series(
  clean,
  parallel(pugToHtml, scss2css, js, json, fonts, img),
)
const watch = series(build, watchFiles)

exports.fonts = fonts
exports.js = js
exports.json = json
exports.img = img
exports.pugToHtml = pugToHtml
exports.scss2css = scss2css
exports.build = build
exports.watch = watch
exports.default = watch

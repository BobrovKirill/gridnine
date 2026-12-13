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
    js: ['app', 'api', 'flight-selection', 'form',].map(name => `${sourceFolder}/js/${name}.js`,),
    img: `${sourceFolder}/images/**/*.{jpg,png,svg,gif,ico}`,
    fonts: `${sourceFolder}/fonts/*.ttf`,
    json: `${sourceFolder}/json/*.json`,
  },
  watch: {
    pug: `${sourceFolder}/**/*.pug`,
    scss: `${sourceFolder}/**/*.scss`,
    js: `${sourceFolder}/js/**/*.js`,
    img: `${sourceFolder}/images/**/*.{jpg,png,svg,gif,ico}`,
    json: `${sourceFolder}/json/*.json`,
  },
  clean: `./${projectFolder}/`,
}

const { Buffer, } = require('node:buffer',)
const { Transform, } = require('node:stream',)
const { pipeline, } = require('node:stream/promises',)
const { src, dest, } = require('gulp',)
const gulp = require('gulp',)
const gulpSass = require('gulp-sass',)(require('sass',),)
const fileInclude = require('gulp-file-include',)
const browsersync = require('browser-sync',).create()
const del = require('del',)
const autoprefixer = require('gulp-autoprefixer',)
const imagemin = require('gulp-imagemin',)
const pug = require('gulp-pug',)
const ttf2woff = require('gulp-ttf2woff',)
const ttf2woff2 = require('gulp-ttf2woff2',)
// import imagemin from 'gulp-imagemin';
// const concat = require('gulp-concat');

function img() {
  return src(path.src.img,)
    .pipe(imagemin(),)
    .pipe(dest(path.build.img,),)
    .pipe(browsersync.stream(),)
}

function pugToHtml() {
  return src(path.src.pug,)
    .pipe(
      pug({
        pretty: true,
      },),
    )
    .pipe(dest(path.build.html,),)
    .pipe(browsersync.stream(),)
}

function fonts() {
  src(path.src.fonts,).pipe(ttf2woff(),).pipe(dest(path.build.fonts,),)
  return src(path.src.fonts,).pipe(ttf2woff2(),).pipe(dest(path.build.fonts,),)
}

function scss2css() {
  return src(path.src.scss,)
    .pipe(gulpSass(),)
    .pipe(autoprefixer(),)
    .pipe(dest(path.build.css,),)
    .pipe(browsersync.stream(),)
}

function js() {
  return src(path.src.js,)
    .pipe(fileInclude(),)
    .pipe(dest(path.build.js,),)
    .pipe(browsersync.stream(),)
}

function json() {
  const minifyFlights = new Transform({
    objectMode: true,
    transform(file, encoding, callback,) {
      if (file.basename === 'flights.json') {
        try {
          const data = JSON.parse(file.contents.toString('utf8',),)
          file.contents = Buffer.from(JSON.stringify(data,),)
        } catch (error) {
          callback(error,)
          return
        }
      }

      callback(null, file,)
    },
  },)

  return pipeline(src(path.src.json,), minifyFlights, dest(path.build.json,).resume(),)
}

function clean() {
  return del(path.clean,)
}

function watchFiles() {
  browsersync.init({
    server: {
      baseDir: `./${projectFolder}/`,
    },
    port: 3000,
    notify: false,
  },)

  gulp.watch([path.watch.pug,], pugToHtml,)
  gulp.watch([path.watch.scss,], scss2css,)
  gulp.watch([path.watch.js,], js,)
  gulp.watch([path.watch.json,], json,)
  gulp.watch([path.build.html,],).on('change', browsersync.reload,)
  gulp.watch([path.build.css,],).on('change', browsersync.reload,)
  gulp.watch([path.build.js,],).on('change', browsersync.reload,)
}

const build = gulp.series(
  clean,
  gulp.parallel(pugToHtml, scss2css, js, json, fonts, img,),
)
const watch = gulp.parallel(build, watchFiles,)

exports.fonts = fonts
exports.js = js
exports.json = json
exports.img = img
exports.pugToHtml = pugToHtml
exports.scss2css = scss2css
exports.build = build
exports.watch = watch
exports.default = watch

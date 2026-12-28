// Only run on trusted HTML freshly built by this checkout.
import { existsSync } from 'node:fs'
import { mkdir, realpath, writeFile } from 'node:fs/promises'
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { launch, requireTool } from './browser.mjs'

async function newDestination(path) {
  const target = resolve(path)
  const checkout = await realpath(fileURLToPath(new URL('../', import.meta.url)))
  const parent = relative(checkout, await realpath(dirname(target)))
  if (!isAbsolute(parent) && parent !== '..' && !parent.startsWith('..' + sep)) {
    throw new Error('Choose an output outside the checkout.')
  }
  if (existsSync(target)) throw new Error('Choose a new output path. Refusing to overwrite ' + target)
  return target
}

async function settle(page) {
  await page.evaluate(async () => {
    await Promise.all([...document.images].map(image => image.decode()))
    await document.fonts.ready
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    if ([...document.fonts].some(font => font.status === 'error')) throw new Error('Font failed to load.')
  })
}

function printContents() {
  const hidden = document.querySelectorAll('.speech, nav, #stage, [role="toolbar"]')
  if ([...hidden].some(el => el.checkVisibility())) throw new Error('Notes or controls visible in print.')
  const excluded = []
  for (const root of hidden) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    while (walker.nextNode()) excluded.push(walker.currentNode.data)
  }
  const slides = [...document.querySelectorAll('article .slide')].map((slide, i) => {
    const title = slide.querySelector('h1')
    if (!title?.checkVisibility() || !title.innerText.trim()) throw new Error('Missing title on slide ' + (i + 1))
    const content = [...slide.querySelectorAll('p, li, th, td, .kicker, .stat, .folio')]
      .filter(el => el.checkVisibility()).map(el => el.innerText)
    return { title: title.innerText, content, text: slide.innerText }
  })
  if (!slides.length) throw new Error('No slides found.')
  return { slides, excluded }
}

async function print(browser, input) {
  const context = await browser.newContext({ offline: true, serviceWorkers: 'block' })
  const errors = []
  context.on('request', request => {
    if (/^https?:/i.test(request.url())) errors.push('Attempted remote request.')
  })
  const page = await context.newPage()
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.goto(pathToFileURL(input).href)
  const views = [[1440, 900], [1024, 768], [390, 844], [320, 568], [844, 390], [1280, 720, 'print']]
  for (const [width, height, media] of views) {
    await page.setViewportSize({ width, height })
    if (media) await page.emulateMedia({ media })
    await settle(page)
    const issues = await page.evaluate(() => {
      const errors = window.harness.check()
      if (document.documentElement.scrollWidth > innerWidth + 1) errors.push('Horizontal overflow.')
      return errors
    })
    if (issues.length) throw new Error((media || width + 'px') + ': ' + issues.join('\n'))
  }
  const expected = await page.evaluate(printContents)
  const bytes = await page.pdf({ width: '1280px', height: '720px', preferCSSPageSize: true, printBackground: true })
  if (errors.length) throw new Error(errors.join('\n'))
  return { bytes, ...expected }
}

// PDF runs can split words, expand ligatures and include invisible direction marks.
function normalize(text) {
  // Some fonts map the shared medial glyph to Farsi yeh instead of Arabic yeh.
  return text.normalize('NFKC').toLowerCase().replace(/[\s\p{Cf}]/gu, '').replaceAll('\u06cc', '\u064a')
}

// Chromium can paint an RTL line one glyph run at a time from the left.
// PDF.js already gives logical character order within each run.
function pageText(items) {
  const line = []
  let text = ''
  for (const item of items) {
    line.push(item)
    if (!item.hasEOL && item !== items.at(-1)) continue
    const first = line.find(run => /[\p{L}\p{N}]/u.test(run.str))
    if (first?.dir === 'rtl') line.reverse()
    text += line.map(run => run.str).join('')
    line.length = 0
  }
  return normalize(text)
}

async function verify({ bytes, slides, excluded }, preview) {
  const pdfjs = await import(pathToFileURL(requireTool.resolve('pdfjs-dist/legacy/build/pdf.mjs')).href)
  const task = pdfjs.getDocument({ data: Uint8Array.from(bytes), isEvalSupported: false })
  try {
    const pdf = await task.promise
    if (pdf.numPages !== slides.length) throw new Error('Expected ' + slides.length + ' pages, got ' + pdf.numPages)
    const privateText = excluded.map(text => normalize(text).slice(0, 32)).filter(text => text.length >= 6)
    for (const [index, slide] of slides.entries()) {
      const page = await pdf.getPage(index + 1)
      const label = 'PDF page ' + (index + 1) + ': '
      const { width, height } = page.getViewport({ scale: 1 })
      if (Math.abs(width / height - 16 / 9) > 0.003) throw new Error(label + 'expected 16:9.')
      const { items } = await page.getTextContent()
      const text = pageText(items)
      if (!text || !text.includes(normalize(slide.title))) throw new Error(label + 'missing or incorrect title.')
      if (slide.content.some(value => !text.includes(normalize(value)))) throw new Error(label + 'missing slide content.')
      const visible = normalize(slide.text)
      if (privateText.some(value => text.includes(value) && !visible.includes(value))) {
        throw new Error(label + 'found speaker notes or controls.')
      }
      if (preview) {
        const viewport = page.getViewport({ scale: 1280 / width })
        const canvas = requireTool('@napi-rs/canvas').createCanvas(1280, 720)
        await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise
        const name = String(index + 1).padStart(3, '0') + '.png'
        await writeFile(join(preview, name), canvas.toBuffer('image/png'), { flag: 'wx' })
      }
      page.cleanup()
    }
  } finally {
    await task.destroy()
  }
}

async function main(args) {
  const [input, output, flag, folder] = args
  if (!/\.html?$/i.test(input) || !/\.pdf$/i.test(output) ||
      !(args.length === 2 || (args.length === 4 && flag === '--preview' && folder))) {
    throw new Error('Usage: node tools/export.mjs <generated.html> <new.pdf> [--preview <new-folder>]')
  }
  const destination = await newDestination(output)
  const preview = folder && await newDestination(folder)
  if (preview === destination) throw new Error('Use different paths for the PDF and previews.')
  const browser = await launch()
  const result = await print(browser, input).finally(() => browser.close())
  if (preview) await mkdir(preview)
  await verify(result, preview)
  await writeFile(destination, result.bytes, { flag: 'wx' })
  console.log('Verified ' + result.slides.length + ' PDF pages.')
}

main(process.argv.slice(2)).catch(error => {
  console.error(error.message)
  process.exitCode = 1
})

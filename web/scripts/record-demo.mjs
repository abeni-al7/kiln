// Records the demo video from a running site:
//   node scripts/record-demo.mjs [url] [out-dir]
// Writes a .webm; docs/media holds the mp4 and gif made from it with ffmpeg.

import { chromium } from 'playwright'

const url = (process.argv[2] ?? 'https://kiln-docker.vercel.app/').replace(/\/$/, '')
const out = process.argv[3] ?? 'demo-out'
const pause = (ms) => new Promise((r) => setTimeout(r, ms))
const scrollTo = (page, selector) =>
  page.evaluate((s) => {
    const el = document.querySelector(s)
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 72, behavior: 'smooth' })
  }, selector)

const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: out, size: { width: 1440, height: 900 } } })
const page = await context.newPage()
await page.goto(url + '/?e=node')
await page.evaluate(() => document.fonts.ready)
await page.locator('.verdict').waitFor()
await pause(3400)

// The two tickets for a one-line source change.
await scrollTo(page, '#rail')
await pause(4200)
await page.evaluate(() => window.scrollBy({ top: 360, behavior: 'smooth' }))
await pause(3000)

// The same Dockerfile when only the lockfile changes, then the README.
await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }))
await pause(900)
await page.getByRole('button', { name: 'The README' }).click()
await pause(1200)
await scrollTo(page, '#rail')
await pause(3600)

// The corrected files.
await scrollTo(page, '#findings')
await pause(3400)
await scrollTo(page, '#suggested')
await pause(3800)

// A two-stage Go build.
await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }))
await pause(800)
await page.getByRole('button', { name: 'Examples' }).click()
await pause(1200)
await page.getByRole('button', { name: /Go service/ }).click()
await page.locator('.verdict').waitFor()
await pause(2400)
await scrollTo(page, '#rail')
await pause(4200)

await context.close()
await browser.close()
console.log(`video written to ${out}`)

import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'

// Keep optional automation packages outside the checkout.
export const requireTool = createRequire(process.env.HARNESS_TOOLS
  ? resolve(process.env.HARNESS_TOOLS, 'package.json')
  : import.meta.url)

export async function launch() {
  const { chromium } = requireTool('playwright')
  if (process.platform === 'win32' && !existsSync(chromium.executablePath())) {
    return chromium.launch({ channel: 'chrome' })
  }
  return chromium.launch()
}

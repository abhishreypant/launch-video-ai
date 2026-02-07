import { chromium, Browser, Page } from "playwright"

export type ScrapedData = {
  url: string
  meta: {
    title: string
    description: string
    ogTitle: string
    ogDescription: string
    ogImage: string
    favicon: string
    themeColor: string
  }
  colors: {
    primary: string[]
    background: string[]
    text: string[]
    accent: string[]
  }
  content: {
    headings: string[]
    taglines: string[]
    features: string[]
    ctaText: string[]
  }
  brand: {
    name: string
    logoUrl: string
    domain: string
  }
}

let browserInstance: Browser | null = null

async function getBrowser(): Promise<Browser> {
  if (!browserInstance) {
    browserInstance = await chromium.launch({
      headless: true,
    })
  }
  return browserInstance
}

export async function closeBrowser(): Promise<void> {
  if (browserInstance) {
    await browserInstance.close()
    browserInstance = null
  }
}

function extractDomain(url: string): string {
  try {
    const urlObj = new URL(url)
    return urlObj.hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}

function brandNameFromDomain(domain: string): string {
  const parts = domain.split(".")
  const name = parts[0]
  return name.charAt(0).toUpperCase() + name.slice(1)
}

function isValidHexColor(color: string): boolean {
  return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(color)
}

function rgbToHex(rgb: string): string | null {
  const match = rgb.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/)
  if (!match) return null
  const r = parseInt(match[1])
  const g = parseInt(match[2])
  const b = parseInt(match[3])
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase()}`
}

function normalizeColor(color: string): string | null {
  if (!color) return null
  color = color.trim()

  if (isValidHexColor(color)) {
    return color.toUpperCase()
  }

  if (color.startsWith("rgb")) {
    return rgbToHex(color)
  }

  return null
}

function getLuminance(hex: string): number {
  const r = parseInt(hex.slice(1, 3), 16) / 255
  const g = parseInt(hex.slice(3, 5), 16) / 255
  const b = parseInt(hex.slice(5, 7), 16) / 255
  return 0.299 * r + 0.587 * g + 0.114 * b
}

function categorizeColors(colors: string[]): ScrapedData["colors"] {
  const result: ScrapedData["colors"] = {
    primary: [],
    background: [],
    text: [],
    accent: [],
  }

  const uniqueColors = [...new Set(colors)]

  for (const color of uniqueColors) {
    const lum = getLuminance(color)

    if (lum > 0.9) {
      result.background.push(color)
    } else if (lum < 0.15) {
      result.text.push(color)
    } else if (lum > 0.5) {
      result.accent.push(color)
    } else {
      result.primary.push(color)
    }
  }

  return result
}

export async function scrapeUrl(url: string): Promise<ScrapedData> {
  const browser = await getBrowser()
  const context = await browser.newContext({
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  })
  const page = await context.newPage()

  try {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 })
    await page.waitForTimeout(2000)

    const data = await page.evaluate(() => {
      const getMeta = (name: string): string => {
        const el = document.querySelector(`meta[name="${name}"], meta[property="${name}"]`)
        return el?.getAttribute("content") || ""
      }

      const getLink = (rel: string): string => {
        const el = document.querySelector(`link[rel="${rel}"], link[rel*="${rel}"]`)
        return el?.getAttribute("href") || ""
      }

      const title = document.title || getMeta("og:title") || ""
      const description = getMeta("description") || getMeta("og:description") || ""

      const headings: string[] = []
      document.querySelectorAll("h1, h2").forEach((el) => {
        const text = el.textContent?.trim()
        if (text && text.length > 3 && text.length < 200) {
          headings.push(text)
        }
      })

      const taglines: string[] = []
      document.querySelectorAll("h1 + p, .hero p, .tagline, [class*='subtitle'], [class*='tagline']").forEach((el) => {
        const text = el.textContent?.trim()
        if (text && text.length > 10 && text.length < 300) {
          taglines.push(text)
        }
      })

      const features: string[] = []
      document.querySelectorAll("[class*='feature'] h3, [class*='benefit'] h3, ul li, .card h3").forEach((el) => {
        const text = el.textContent?.trim()
        if (text && text.length > 3 && text.length < 100) {
          features.push(text)
        }
      })

      const ctaText: string[] = []
      document.querySelectorAll("a[class*='btn'], a[class*='button'], button, [class*='cta']").forEach((el) => {
        const text = el.textContent?.trim()
        if (text && text.length > 2 && text.length < 50) {
          ctaText.push(text)
        }
      })

      const colors: string[] = []
      const computedStyles = [
        document.body,
        document.querySelector("header"),
        document.querySelector("nav"),
        document.querySelector("main"),
        document.querySelector("[class*='hero']"),
        document.querySelector("a[class*='btn'], button"),
        document.querySelector("h1"),
      ].filter(Boolean)

      computedStyles.forEach((el) => {
        if (!el) return
        const style = window.getComputedStyle(el)
        if (style.backgroundColor && style.backgroundColor !== "rgba(0, 0, 0, 0)") {
          colors.push(style.backgroundColor)
        }
        if (style.color) {
          colors.push(style.color)
        }
      })

      document.querySelectorAll("a[class*='btn'], a[class*='button'], button").forEach((el) => {
        const style = window.getComputedStyle(el)
        if (style.backgroundColor && style.backgroundColor !== "rgba(0, 0, 0, 0)") {
          colors.push(style.backgroundColor)
        }
      })

      const logoEl = document.querySelector("[class*='logo'] img, header img, nav img, a[href='/'] img")
      const logoUrl = logoEl?.getAttribute("src") || ""

      return {
        meta: {
          title,
          description,
          ogTitle: getMeta("og:title"),
          ogDescription: getMeta("og:description"),
          ogImage: getMeta("og:image"),
          favicon: getLink("icon") || getLink("shortcut icon") || "/favicon.ico",
          themeColor: getMeta("theme-color"),
        },
        content: {
          headings: headings.slice(0, 10),
          taglines: taglines.slice(0, 5),
          features: features.slice(0, 10),
          ctaText: [...new Set(ctaText)].slice(0, 5),
        },
        rawColors: colors,
        logoUrl,
      }
    })

    const normalizedColors = data.rawColors
      .map(normalizeColor)
      .filter((c): c is string => c !== null)

    const domain = extractDomain(url)

    let logoUrl = data.logoUrl
    if (logoUrl && !logoUrl.startsWith("http")) {
      logoUrl = new URL(logoUrl, url).href
    }

    let ogImage = data.meta.ogImage
    if (ogImage && !ogImage.startsWith("http")) {
      ogImage = new URL(ogImage, url).href
    }

    return {
      url,
      meta: {
        ...data.meta,
        ogImage,
      },
      colors: categorizeColors(normalizedColors),
      content: data.content,
      brand: {
        name: brandNameFromDomain(domain),
        logoUrl,
        domain,
      },
    }
  } finally {
    await context.close()
  }
}

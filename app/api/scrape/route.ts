import { NextRequest, NextResponse } from "next/server"
import { scrapeUrl, ScrapedData } from "@/lib/scraper"

type ScrapeRequestBody = {
  url: string
}

/**
 * API endpoint to scrape a URL and extract brand/content data
 *
 * POST /api/scrape
 * Body: { url: string }
 * Returns: ScrapedData with meta, colors, content, and brand info
 */
export async function POST(request: NextRequest) {
  try {
    const body: ScrapeRequestBody = await request.json()
    const { url } = body

    if (!url) {
      return NextResponse.json(
        { error: "URL is required" },
        { status: 400 }
      )
    }

    // Validate URL format
    try {
      new URL(url)
    } catch {
      return NextResponse.json(
        { error: "Invalid URL format" },
        { status: 400 }
      )
    }

    const data: ScrapedData = await scrapeUrl(url)

    return NextResponse.json({
      success: true,
      data,
    })
  } catch (error) {
    console.error("Scrape error:", error)
    return NextResponse.json(
      {
        error: "Failed to scrape URL",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    description: "POST to this endpoint with { url } to scrape a website for brand data",
    example: {
      url: "https://example.com",
    },
  })
}

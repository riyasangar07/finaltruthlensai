import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();

    if (!url || typeof url !== "string") {
      return NextResponse.json({ success: false, error: "Invalid URL provided." }, { status: 400 });
    }

    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      return NextResponse.json({ success: false, error: "Only http and https protocols are supported." }, { status: 400 });
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000); // 8 second timeout

    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 TruthLensAI/1.0",
      },
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Failed to fetch URL: ${response.status} ${response.statusText}`);
    }

    const html = await response.text();
    const domain = new URL(url).hostname;

    // Basic regex-based extraction to avoid complex dependencies
    const titleMatch = html.match(/<title>(.*?)<\/title>/i);
    const title = titleMatch ? titleMatch[1].trim() : "";

    const metaDescriptionMatch = html.match(/<meta name="description" content="(.*?)"/i);
    const description = metaDescriptionMatch ? metaDescriptionMatch[1].trim() : "";

    const ogTitleMatch = html.match(/<meta property="og:title" content="(.*?)"/i);
    const ogTitle = ogTitleMatch ? ogTitleMatch[1].trim() : title;

    const ogDescriptionMatch = html.match(/<meta property="og:description" content="(.*?)"/i);
    const ogDescription = ogDescriptionMatch ? ogDescriptionMatch[1].trim() : description;

    // Extract paragraph text as main content
    const paragraphs = html.match(/<p>(.*?)<\/p>/gi) || [];
    let content = paragraphs
      .map(p => p.replace(/<[^>]*>/g, "").trim())
      .filter(p => p.length > 40) // Filter out short snippets
      .join("\n\n")
      .slice(0, 5000); // Limit to 5000 chars

    // Clean up content
    content = content.replace(/\s+/g, " ").trim();

    if (!content && !ogDescription) {
      return NextResponse.json({ 
        success: false, 
        error: "This website blocked automatic extraction. Please paste the article text manually." 
      }, { status: 422 });
    }

    return NextResponse.json({
      success: true,
      url,
      domain,
      title: ogTitle || title,
      description: ogDescription || description,
      content,
      wordCount: content.split(/\s+/).length,
    });

  } catch (error: any) {
    console.error("URL Extraction Error:", error);
    return NextResponse.json({ 
      success: false, 
      error: error.name === 'AbortError' ? "Request timed out." : "Could not extract article content. Please paste the article text manually." 
    }, { status: 500 });
  }
}

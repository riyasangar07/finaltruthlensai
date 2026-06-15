
import { NextRequest, NextResponse } from "next/server";
import { XMLParser } from "fast-xml-parser";

const RSS_FEEDS: Record<string, string> = {
  sports: "https://news.google.com/rss/search?q=sports&hl=en-IN&gl=IN&ceid=IN:en",
  technology: "https://news.google.com/rss/search?q=technology&hl=en-IN&gl=IN&ceid=IN:en",
  business: "https://news.google.com/rss/search?q=business&hl=en-IN&gl=IN&ceid=IN:en",
  health: "https://news.google.com/rss/search?q=health&hl=en-IN&gl=IN&ceid=IN:en",
};

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category") || "technology";
  
  const rssUrl = RSS_FEEDS[category];
  
  if (!rssUrl) {
    return NextResponse.json({ success: false, error: "Invalid category" }, { status: 400 });
  }

  try {
    const response = await fetch(rssUrl, {
      next: { revalidate: 3600 }, // Cache for 1 hour
    });

    if (!response.ok) {
      throw new Error("Failed to fetch RSS feed");
    }

    const xmlData = await response.text();
    const parser = new XMLParser({
      ignoreAttributes: false,
      attributeNamePrefix: "@_",
    });
    
    const jsonObj = parser.parse(xmlData);
    const items = jsonObj.rss.channel.item || [];
    
    // Map RSS items to standard article format
    const articles = items.slice(0, 8).map((item: any) => {
      // Basic HTML tag removal from description
      const rawDesc = item.description || "";
      const cleanDesc = rawDesc.replace(/<[^>]*>/g, "").trim();
      
      return {
        title: item.title,
        source: item.source?.["#text"] || "Google News",
        description: cleanDesc,
        url: item.link,
        publishedAt: item.pubDate,
        category: category.charAt(0).toUpperCase() + category.slice(1),
      };
    });

    return NextResponse.json({
      success: true,
      category,
      articles,
    });
  } catch (error) {
    console.error("Latest news fetch error:", error);
    return NextResponse.json({ 
      success: false, 
      error: "Could not load latest news right now." 
    }, { status: 500 });
  }
}


import { generateAiNewsAnalysis, AiNewsAnalysisOutput } from "@/ai/flows/ai-news-analysis-explanation-flow";

export type ResearchLink = {
  label: string;
  url: string;
};

export type AnalysisResult = AiNewsAnalysisOutput & {
  isFallback: boolean;
  researchLinks: ResearchLink[];
  inputUrl: string | null;
  inputFileName: string | null;
  sourceDomain: string | null;
  articleTitle: string | null;
  extractionWarning: string | null;
};

const CLICKBAIT_WORDS = ["shocking", "unbelievable", "viral", "exposed", "miracle", "secret", "breaking", "truth about", "you won't believe"];
const EMOTIONAL_WORDS = ["terrifying", "horrific", "outrage", "disgusting", "criminal", "scandal", "vile", "must share", "government hiding", "media silent", "urgent"];
const OFFICIAL_SOURCES = ["reuters", "apnews", "bbc", "cnn", "nytimes", "wsj", "thehindu", "pib.gov", "who.int", "official website"];

const buildResearchLinks = (text: string, domain?: string | null): ResearchLink[] => {
  const query = text
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .filter(word => word.length > 2)
    .slice(0, 10)
    .join(" ");

  const encodedQuery = encodeURIComponent(query);

  const links = [
    {
      label: "Search on Google",
      url: `https://www.google.com/search?q=${encodedQuery}`,
    },
    {
      label: "Search on Google News",
      url: `https://news.google.com/search?q=${encodedQuery}`,
    },
    {
      label: "Search fact-check reports",
      url: `https://www.google.com/search?q=${encodeURIComponent(query + " fact check")}`,
    },
    {
      label: "Search official sources",
      url: `https://www.google.com/search?q=${encodeURIComponent(query + " official source")}`,
    },
  ];

  if (domain) {
    links.push({
      label: "Check source reputation",
      url: `https://www.google.com/search?q=${encodeURIComponent(domain + " credibility reputation")}`,
    });
  }

  return links;
};

export async function analyzeNewsContent(text: string, type: string, options: { fileName?: string } = {}): Promise<AnalysisResult> {
  let extractionData: any = null;
  let processingText = text;
  let extractionWarning = "";
  let sourceDomain = "";
  let articleTitle = "";
  let articleDescription = "";
  const inputFileName = options.fileName || null;

  if (type === "url") {
    try {
      const res = await fetch("/api/extract-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: text }),
      });
      const data = await res.json();
      
      if (data.success && (data.content || data.title || data.description)) {
        processingText = `${data.title || ""}\n\n${data.description || ""}\n\n${data.content || ""}`;
        sourceDomain = data.domain || "";
        articleTitle = data.title || "";
        articleDescription = data.description || "";
        extractionWarning = "";
        extractionData = data;
      } else {
        extractionWarning = "This website blocked automatic article extraction. Showing URL-based analysis instead. For better accuracy, paste the article text manually.";
        processingText = `Analyze this news URL even though full article extraction failed.
        
URL: ${text}
Source domain: ${new URL(text).hostname}

Important:
Since full article text could not be extracted, do not mark it as definitely true or fake. Give an Unverified or Misleading verdict unless there are strong suspicious URL/domain/headline signals.`;
        sourceDomain = new URL(text).hostname;
      }
    } catch (err: any) {
      console.warn("URL extraction failed, continuing with URL-only analysis:", err);
      extractionWarning = "This website blocked automatic article extraction. Showing URL-based analysis instead. Paste the article text manually for better accuracy.";
      processingText = `Analyze this news URL even though full article extraction failed.

URL: ${text}
Source domain: ${new URL(text).hostname}

Important:
Since full article text could not be extracted, do not claim this is definitely true or fake. Classify as Unverified unless there are clear suspicious signals.`;
      sourceDomain = new URL(text).hostname;
    }
  }

  const lowercaseText = processingText.toLowerCase();
  
  // Rule-based heuristic scores and signal gathering
  let redFlags: string[] = [];
  let evidenceSignals: string[] = [];
  let baseScore = 50; 

  if (extractionWarning) {
    redFlags.push("Article content could not be extracted automatically");
  }

  if (type === "file") {
    evidenceSignals.push(`Analyzed content from file: ${inputFileName}`);
  }

  // URL specific heuristics
  if (extractionData) {
    evidenceSignals.push(`Successfully extracted content from: ${extractionData.domain}`);
    if (extractionData.wordCount < 100) {
      redFlags.push("Article content is unusually short for a professional news report.");
      baseScore -= 10;
    }
    if (extractionData.title?.length < 10) {
      redFlags.push("Headline lacks descriptive keywords.");
    }
  }

  // General heuristics
  CLICKBAIT_WORDS.forEach(word => {
    if (lowercaseText.includes(word)) {
      redFlags.push(`Contains clickbait term: "${word}"`);
      baseScore -= 10;
    }
  });

  EMOTIONAL_WORDS.forEach(word => {
    if (lowercaseText.includes(word)) {
      redFlags.push(`Uses emotionally manipulative phrasing: "${word}"`);
      baseScore -= 12;
    }
  });

  if (processingText.toUpperCase() === processingText && processingText.length > 50) {
    redFlags.push("Excessive use of ALL CAPS (shouting tone)");
    baseScore -= 15;
  }

  OFFICIAL_SOURCES.forEach(source => {
    if (lowercaseText.includes(source)) {
      evidenceSignals.push(`Mentions reputable source: ${source}`);
      baseScore += 25;
    }
  });

  // Fallback Logic
  let fallbackVerdict: AnalysisResult["verdict"] = "Unverified";
  if (baseScore < 30) fallbackVerdict = "Likely Fake";
  else if (baseScore < 50) fallbackVerdict = "Misleading";
  else fallbackVerdict = "Unverified";

  const researchLinks = buildResearchLinks(articleTitle || processingText.slice(0, 100), sourceDomain);

  const ruleBasedFallback: AnalysisResult = {
    verdict: fallbackVerdict,
    confidenceScore: Math.min(95, Math.max(5, Math.abs(baseScore - 50) + 20)),
    summary: extractionWarning ? "Analysis based only on available metadata." : "Preliminary rule-based scan of the content provided.",
    explanation: extractionWarning 
      ? "Full article content could not be extracted, so this result is based only on basic signals. Providing manual verification links."
      : (extractionData 
        ? `Analysis based on extracted content. The content shows ${redFlags.length} red flags. Automatic AI verification failed, showing linguistic pattern analysis.`
        : "AI verification is temporarily unavailable. Displaying linguistic pattern analysis based on input content."),
    sourceAnalysis: sourceDomain 
      ? `Content associated with domain: ${sourceDomain}. Source credibility could not be fully verified via AI.`
      : (inputFileName ? `Content extracted from file: ${inputFileName}. No source URL provided for domain reputation analysis.` : "No source URL provided for domain reputation analysis."),
    evidenceSignals,
    redFlags,
    factCheckChecklist: [
      "Search for the headline on Google News",
      "Check official government or agency websites",
      "Verify the author's credentials on LinkedIn or official press pages"
    ],
    recommendation: extractionWarning 
      ? "Open the research links or provide more text manually."
      : (baseScore < 50 ? "Be extremely cautious. This content shows signs of misinformation." : "The content appears to follow some standards, but cross-verify with primary sources."),
    isFallback: true,
    researchLinks,
    inputUrl: type === 'url' ? text : null,
    inputFileName: inputFileName,
    sourceDomain: sourceDomain || null,
    articleTitle: articleTitle || null,
    extractionWarning: extractionWarning || null
  };

  // Call Gemini AI
  try {
    const aiInput = {
      inputText: processingText,
      inputType: type,
      inputUrl: type === 'url' ? text : undefined,
      inputFileName: inputFileName || undefined,
      sourceDomain,
      articleTitle,
      articleDescription
    };
    
    const aiResult = await generateAiNewsAnalysis(aiInput);
    return {
      ...aiResult,
      isFallback: false,
      researchLinks,
      inputUrl: type === 'url' ? text : null,
      inputFileName: inputFileName,
      sourceDomain: sourceDomain || null,
      articleTitle: articleTitle || null,
      extractionWarning: extractionWarning || null
    };
  } catch (err) {
    console.error("GenAI News Analysis failed, using fallback.", err);
    return ruleBasedFallback;
  }
}

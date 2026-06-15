import { generateAiNewsAnalysis, AiNewsAnalysisOutput } from "@/ai/flows/ai-news-analysis-explanation-flow";

export type ResearchLink = {
  label: string;
  url: string;
};

export type AnalysisResult = AiNewsAnalysisOutput & {
  isFallback: boolean;
  researchLinks: ResearchLink[];
};

const CLICKBAIT_WORDS = ["secret", "shocking", "unbelievable", "viral", "exposed", "truth about", "instant", "magic", "you won't believe", "miracle"];
const EMOTIONAL_WORDS = ["terrifying", "horrific", "outrage", "disgusting", "criminal", "scandal", "vile", "must share", "government hiding", "media silent", "urgent"];
const OFFICIAL_SOURCES = ["reuters", "apnews", "bbc", "cnn", "nytimes", "wsj", "thehindu", "pib.gov", "who.int", "official website"];

const buildResearchLinks = (claimText: string): ResearchLink[] => {
  // Clean text and get a useful search query
  const query = claimText
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .filter(word => word.length > 2)
    .slice(0, 12)
    .join(" ");

  const encodedQuery = encodeURIComponent(query);

  return [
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
};

export async function analyzeNewsContent(text: string, type: string): Promise<AnalysisResult> {
  const lowercaseText = text.toLowerCase();
  
  // Rule-based heuristic scores and signal gathering
  let redFlags: string[] = [];
  let evidenceSignals: string[] = [];
  let baseScore = 50; // Neutral starting point

  // 1. Clickbait check
  CLICKBAIT_WORDS.forEach(word => {
    if (lowercaseText.includes(word)) {
      redFlags.push(`Contains clickbait term: "${word}"`);
      baseScore -= 10;
    }
  });

  // 2. Emotional manipulation check
  EMOTIONAL_WORDS.forEach(word => {
    if (lowercaseText.includes(word)) {
      redFlags.push(`Uses emotionally manipulative phrasing: "${word}"`);
      baseScore -= 12;
    }
  });

  // 3. Structural checks
  if (text.toUpperCase() === text && text.length > 50) {
    redFlags.push("Excessive use of ALL CAPS (shouting tone)");
    baseScore -= 15;
  }

  if ((text.match(/!/g) || []).length > 3) {
    redFlags.push("Excessive exclamation marks indicative of sensationalism");
    baseScore -= 8;
  }

  // 4. Source & Evidence checks
  let sourceFound = false;
  OFFICIAL_SOURCES.forEach(source => {
    if (lowercaseText.includes(source)) {
      evidenceSignals.push(`Mentions reputable source: ${source}`);
      baseScore += 25;
      sourceFound = true;
    }
  });

  if (!lowercaseText.includes("http") && !lowercaseText.includes("www")) {
    redFlags.push("Lack of direct URLs or verifiable digital links");
    baseScore -= 5;
  } else {
    evidenceSignals.push("Contains URLs for reference");
  }

  // 5. Length check
  if (text.length < 100) {
    redFlags.push("Text is very short, lacking necessary context for verification");
    baseScore -= 10;
  }

  // Fallback Logic
  let fallbackVerdict: AnalysisResult["verdict"] = "Unverified";
  if (baseScore < 30) fallbackVerdict = "Likely Fake";
  else if (baseScore < 50) fallbackVerdict = "Misleading";
  else if (baseScore < 75) fallbackVerdict = "Unverified";
  else fallbackVerdict = "Likely True";

  const researchLinks = buildResearchLinks(text);

  const ruleBasedFallback: AnalysisResult = {
    verdict: fallbackVerdict,
    confidenceScore: Math.min(95, Math.max(5, Math.abs(baseScore - 50) + 30)),
    summary: "Preliminary rule-based scan of the content provided.",
    explanation: `AI verification is temporarily unavailable. Based on linguistic patterns, this content has ${redFlags.length} red flags and ${evidenceSignals.length} credibility signals.`,
    evidenceSignals,
    redFlags,
    factCheckChecklist: [
      "Search for the headline on Google News",
      "Check official government or agency websites",
      "Look for the same story on Reuters or AP News",
      "Verify the author's credentials"
    ],
    recommendation: baseScore < 50 ? "Be extremely cautious. This content shows signs of misinformation." : "The content appears to follow some professional standards, but cross-verify with primary sources.",
    isFallback: true,
    researchLinks
  };

  // Call Gemini AI
  try {
    const aiResult = await generateAiNewsAnalysis({ inputText: text, inputType: type });
    return {
      ...aiResult,
      isFallback: false,
      researchLinks
    };
  } catch (err) {
    console.error("GenAI News Analysis failed, using fallback.", err);
    return ruleBasedFallback;
  }
}

/**
 * Test Examples:
 * 
 * Fake-style:
 * "SHOCKING! Government secretly gives free iPhones to everyone. Share this before it is deleted."
 * 
 * True-style:
 * "The Reserve Bank of India announced its latest monetary policy decision on its official website today, maintaining the repo rate at 6.5%."
 * 
 * Misleading:
 * "Drinking hot water with lemon cures all viruses immediately according to a secret report."
 */

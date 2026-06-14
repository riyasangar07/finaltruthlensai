import { generateAiNewsAnalysisExplanation, AiNewsAnalysisExplanationInput } from "@/ai/flows/ai-news-analysis-explanation-flow";

export type AnalysisResult = {
  authenticityScore: number;
  classification: "Real" | "Fake" | "Misleading" | "Clickbait" | "Partially True";
  confidence: "Low" | "Medium" | "High";
  sourceCredibilityScore: number;
  bias: "Left" | "Right" | "Neutral" | "Mixed";
  sentiment: "Positive" | "Negative" | "Neutral";
  riskLevel: "Low" | "Medium" | "High";
  suspiciousKeywords: string[];
  clickbaitIndicators: string[];
  emotionalManipulationTerms: string[];
  missingEvidenceIndicators: string[];
  explanation: string;
};

const CLICKBAIT_WORDS = ["secret", "shocking", "you won't believe", "miracle", "exposed", "truth about", "instant", "magic"];
const EMOTIONAL_WORDS = ["terrifying", "horrific", "outrage", "disgusting", "criminal", "scandal", "vile"];
const OFFICIAL_SOURCES = ["reuters", "apnews", "bbc", "cnn", "nytimes", "wsj", "thehindu", "pib.gov", "who.int"];

export async function analyzeNewsContent(text: string, type: string): Promise<AnalysisResult> {
  const lowercaseText = text.toLowerCase();
  
  // Rule-based heuristic scores
  let baseScore = 75;
  let suspiciousKeywords: string[] = [];
  let clickbaitIndicators: string[] = [];
  let emotionalManipulationTerms: string[] = [];
  let missingEvidenceIndicators: string[] = [];

  // Check clickbait
  CLICKBAIT_WORDS.forEach(word => {
    if (lowercaseText.includes(word)) {
      baseScore -= 8;
      clickbaitIndicators.push(word);
    }
  });

  // Check emotional manipulation
  EMOTIONAL_WORDS.forEach(word => {
    if (lowercaseText.includes(word)) {
      baseScore -= 10;
      emotionalManipulationTerms.push(word);
    }
  });

  // Structural checks
  if (text.toUpperCase() === text && text.length > 50) {
    baseScore -= 15;
    suspiciousKeywords.push("ALL CAPS");
  }

  if ((text.match(/!/g) || []).length > 3) {
    baseScore -= 10;
    clickbaitIndicators.push("Excessive exclamation marks");
  }

  // Source credibility heuristics
  let sourceScore = 50;
  OFFICIAL_SOURCES.forEach(source => {
    if (lowercaseText.includes(source)) {
      baseScore += 15;
      sourceScore += 30;
    }
  });

  if (!lowercaseText.includes("http") && !lowercaseText.includes("www")) {
    baseScore -= 5;
    missingEvidenceIndicators.push("No direct URLs cited");
  }

  // Clamp score
  const finalAuthenticityScore = Math.min(100, Math.max(0, baseScore));
  
  // Classification logic
  let classification: AnalysisResult["classification"] = "Real";
  if (finalAuthenticityScore < 40) classification = "Fake";
  else if (finalAuthenticityScore < 60) classification = "Misleading";
  else if (finalAuthenticityScore < 75) classification = "Partially True";
  
  if (clickbaitIndicators.length > 2 && finalAuthenticityScore > 50) classification = "Clickbait";

  const riskLevel: AnalysisResult["riskLevel"] = finalAuthenticityScore < 50 ? "High" : finalAuthenticityScore < 80 ? "Medium" : "Low";
  const confidence: AnalysisResult["confidence"] = text.length > 500 ? "High" : "Medium";
  const bias: AnalysisResult["bias"] = emotionalManipulationTerms.length > 2 ? "Mixed" : "Neutral";
  const sentiment: AnalysisResult["sentiment"] = emotionalManipulationTerms.length > 1 ? "Negative" : "Neutral";

  const ruleBasedExplanation = `TruthLens AI has analyzed the content. It found ${clickbaitIndicators.length} clickbait indicators and ${emotionalManipulationTerms.length} emotional manipulation markers. Authenticity score is ${finalAuthenticityScore}/100.`;

  // Call GenAI flow for enhanced explanation
  let finalExplanation = ruleBasedExplanation;
  try {
    const aiExplanationInput: AiNewsAnalysisExplanationInput = {
      inputText: text,
      inputType: type,
      authenticityScore: finalAuthenticityScore,
      classification,
      confidence,
      sourceCredibilityScore: sourceScore,
      bias,
      sentiment,
      riskLevel,
      suspiciousKeywords,
      clickbaitIndicators,
      emotionalManipulationTerms,
      missingEvidenceIndicators,
      ruleBasedExplanation
    };
    const { explanation } = await generateAiNewsAnalysisExplanation(aiExplanationInput);
    finalExplanation = explanation;
  } catch (err) {
    console.error("GenAI Explanation failed, falling back to rules.", err);
  }

  return {
    authenticityScore: finalAuthenticityScore,
    classification,
    confidence,
    sourceCredibilityScore: sourceScore,
    bias,
    sentiment,
    riskLevel,
    suspiciousKeywords,
    clickbaitIndicators,
    emotionalManipulationTerms,
    missingEvidenceIndicators,
    explanation: finalExplanation
  };
}

'use server';
/**
 * @fileOverview This file implements a Genkit flow for generating a comprehensive AI-powered explanation of news analysis results.
 *
 * - generateAiNewsAnalysisExplanation - A function that handles the generation of the news analysis explanation.
 * - AiNewsAnalysisExplanationInput - The input type for the generateAiNewsAnalysisExplanation function.
 * - AiNewsAnalysisExplanationOutput - The return type for the generateAiNewsAnalysisExplanation function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AiNewsAnalysisExplanationInputSchema = z.object({
  inputText: z.string().describe('The original text or content that was analyzed.'),
  inputType: z.string().describe('The type of input content (e.g., "text", "url", "social media post").'),
  authenticityScore: z.number().min(0).max(100).describe('A score from 0-100 indicating the authenticity of the content.'),
  classification: z.union([
    z.literal('Real'),
    z.literal('Fake'),
    z.literal('Misleading'),
    z.literal('Clickbait'),
    z.literal('Partially True'),
  ]).describe('The classification of the content regarding its veracity.'),
  confidence: z.union([
    z.literal('Low'),
    z.literal('Medium'),
    z.literal('High'),
  ]).describe('The confidence level of the AI in its classification.'),
  sourceCredibilityScore: z.number().min(0).max(100).describe('A score from 0-100 indicating the credibility of the source.'),
  bias: z.union([
    z.literal('Left'),
    z.literal('Right'),
    z.literal('Neutral'),
    z.literal('Mixed'),
  ]).describe('The detected political or ideological bias of the content or source.'),
  sentiment: z.union([
    z.literal('Positive'),
    z.literal('Negative'),
    z.literal('Neutral'),
  ]).describe('The overall sentiment expressed in the content.'),
  riskLevel: z.union([
    z.literal('Low'),
    z.literal('Medium'),
    z.literal('High'),
  ]).describe('The overall risk level associated with the content.'),
  suspiciousKeywords: z.array(z.string()).describe('A list of suspicious keywords found in the content.'),
  clickbaitIndicators: z.array(z.string()).describe('A list of phrases or patterns indicating clickbait.'),
  emotionalManipulationTerms: z.array(z.string()).describe('A list of terms used for emotional manipulation.'),
  missingEvidenceIndicators: z.array(z.string()).describe('A list of indicators suggesting a lack of evidence or sources.'),
  ruleBasedExplanation: z.string().optional().describe('An optional existing rule-based explanation to improve upon.'),
});
export type AiNewsAnalysisExplanationInput = z.infer<typeof AiNewsAnalysisExplanationInputSchema>;

const AiNewsAnalysisExplanationOutputSchema = z.object({
  explanation: z.string().describe('A comprehensive explanation of the news analysis results.'),
});
export type AiNewsAnalysisExplanationOutput = z.infer<typeof AiNewsAnalysisExplanationOutputSchema>;

const explainNewsAnalysisPrompt = ai.definePrompt({
  name: 'explainNewsAnalysisPrompt',
  input: { schema: AiNewsAnalysisExplanationInputSchema },
  output: { schema: AiNewsAnalysisExplanationOutputSchema },
  prompt: `You are an AI assistant specialized in fake news detection and fact-checking. Your task is to generate a comprehensive and nuanced explanation of a news analysis report. The explanation should detail the authenticity score, classification, reasoning, and highlight suspicious elements and credible indicators.\n\nHere is the analysis data:\n\nAnalyzed Content Type: {{{inputType}}}\nOriginal Content: "{{{inputText}}}"\n\nAuthenticity Score: {{{authenticityScore}}}/100\nClassification: {{{classification}}}\nConfidence Level: {{{confidence}}}\nSource Credibility Score: {{{sourceCredibilityScore}}}/100\nBias: {{{bias}}}\nSentiment: {{{sentiment}}}\nOverall Risk Level: {{{riskLevel}}}\n\nIdentified Suspicious Keywords: {{#if suspiciousKeywords}}{{#each suspiciousKeywords}} "{{{this}}}", {{/each}}{{else}}None detected.{{/if}}\nIdentified Clickbait Indicators: {{#if clickbaitIndicators}}{{#each clickbaitIndicators}} "{{{this}}}", {{/each}}{{else}}None detected.{{/if}}\nIdentified Emotional Manipulation Terms: {{#if emotionalManipulationTerms}}{{#each emotionalManipulationTerms}} "{{{this}}}", {{/each}}{{else}}None detected.{{/if}}\nIdentified Missing Evidence Indicators: {{#if missingEvidenceIndicators}}{{#each missingEvidenceIndicators}} "{{{this}}}", {{/each}}{{else}}None detected.{{/if}}\n\n{{#if ruleBasedExplanation}}\nYou have also been provided with an initial rule-based explanation:\n"{{{ruleBasedExplanation}}}"\nImprove upon this explanation by making it more comprehensive, nuanced, and detailed, incorporating all the provided analysis data. Focus on clarity and educational value for the user.\n{{else}}\nGenerate a detailed explanation based on the analysis data provided above.\n{{/if}}\n\nYour explanation should:\n1.  **Start with a clear summary** of the authenticity score and classification.\n2.  **Explain the Authenticity Score** ({{{authenticityScore}}}/100) and **Classification** ({{{classification}}}), describing what they mean in context.\n3.  **Detail the Reasoning**: Based on the provided data, explain *why* the content received its classification and authenticity score.\n    *   Mention the **Confidence Level** ({{{confidence}}}) in the assessment.\n    *   Discuss the **Source Credibility Score** ({{{sourceCredibilityScore}}}/100) and its implications.\n    *   Elaborate on the detected **Bias** ({{{bias}}}) and **Sentiment** ({{{sentiment}}}).\n4.  **Highlight Suspicious Elements**: Clearly list and explain the impact of any detected `suspiciousKeywords`, `clickbaitIndicators`, `emotionalManipulationTerms`, and `missingEvidenceIndicators`. Provide examples from the `inputText` if applicable to illustrate these points (though direct quoting from inputText needs care to avoid exceeding context limits or misinterpretation).\n5.  **Identify Credible Indicators**: If there are elements that contribute positively (e.g., factual language, cited sources, balanced tone), mention them, even if the overall score is low. (Implicitly, the absence of suspicious indicators could be a credible one).\n6.  **Explain the Overall Risk Level** ({{{riskLevel}}}) and what users should consider when encountering similar content.\n7.  **Adopt an educational tone**: Help the user understand how to identify these patterns themselves.\n\nEnsure the explanation is well-structured, easy to understand, and provides actionable insights.`
});

const aiNewsAnalysisExplanationFlow = ai.defineFlow(
  {
    name: 'aiNewsAnalysisExplanationFlow',
    inputSchema: AiNewsAnalysisExplanationInputSchema,
    outputSchema: AiNewsAnalysisExplanationOutputSchema,
  },
  async (input) => {
    const { output } = await explainNewsAnalysisPrompt(input);
    return output!;
  }
);

export async function generateAiNewsAnalysisExplanation(
  input: AiNewsAnalysisExplanationInput
): Promise<AiNewsAnalysisExplanationOutput> {
  return aiNewsAnalysisExplanationFlow(input);
}

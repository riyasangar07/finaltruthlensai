
'use server';
/**
 * @fileOverview This file implements a Genkit flow for generating a comprehensive AI-powered news verification analysis.
 *
 * - generateAiNewsAnalysis - A function that handles the generation of the news analysis.
 * - AiNewsAnalysisInput - The input type for the analysis.
 * - AiNewsAnalysisOutput - The return type for the analysis.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AiNewsAnalysisInputSchema = z.object({
  inputText: z.string().describe('The original text or content to be analyzed.'),
  inputType: z.string().describe('The type of input content (e.g., "text", "url", "voice", "file").'),
  inputUrl: z.string().optional().describe('The URL of the source if applicable.'),
  inputFileName: z.string().optional().describe('The name of the uploaded file if applicable.'),
  sourceDomain: z.string().optional().describe('The domain of the source.'),
  articleTitle: z.string().optional().describe('The title of the article if extracted.'),
  articleDescription: z.string().optional().describe('The description of the article if extracted.'),
});
export type AiNewsAnalysisInput = z.infer<typeof AiNewsAnalysisInputSchema>;

const AiNewsAnalysisOutputSchema = z.object({
  verdict: z.enum(['Likely True', 'Likely Fake', 'Misleading', 'Unverified', 'Satire/Opinion']).describe('The classification of the news content.'),
  confidenceScore: z.number().min(0).max(100).describe('Confidence level from 0-100.'),
  summary: z.string().describe('A short 2-3 line summary of the news claim.'),
  explanation: z.string().describe('Detailed explanation of why this verdict was reached.'),
  sourceAnalysis: z.string().describe('Analysis of the source domain and publication context.'),
  evidenceSignals: z.array(z.string()).describe('List of points showing signs of credibility.'),
  redFlags: z.array(z.string()).describe('List of points showing suspicious signs.'),
  factCheckChecklist: z.array(z.string()).describe('Actions the user should take to verify further.'),
  recommendation: z.string().describe('Final advice to the user.'),
});
export type AiNewsAnalysisOutput = z.infer<typeof AiNewsAnalysisOutputSchema>;

const explainNewsAnalysisPrompt = ai.definePrompt({
  name: 'explainNewsAnalysisPrompt',
  input: { schema: AiNewsAnalysisInputSchema },
  output: { schema: AiNewsAnalysisOutputSchema },
  prompt: `You are a professional fact-checking and media literacy assistant. Analyze the given news content carefully.

{{#if (eq inputType "url")}}
You are analyzing a news article extracted from a URL.
URL: {{{inputUrl}}}
Source domain: {{{sourceDomain}}}
Title: {{{articleTitle}}}
Description: {{{articleDescription}}}
{{/if}}

{{#if (eq inputType "file")}}
You are analyzing text extracted from an uploaded file or PDF.
File name: {{{inputFileName}}}
{{/if}}

Content to analyze:
{{{inputText}}}

Classify it as Likely True, Likely Fake, Misleading, Unverified, or Satire/Opinion. Do not give random answers. Base your decision on:
- Credibility signals (citations, official sources, transparency)
- Emotional language (sensationalism, outrage, clickbait patterns)
- Source quality (known publishers vs unknown/suspicious domains)
- Evidence (verifiable facts vs vague/secret claims)
- Dates, names, and specific locations
- Exaggeration and "too good/bad to be true" patterns
- Missing context or selective reporting
- Logical consistency

Important for URL and File analysis:
- Do not assume the content is true just because it comes from a URL or a PDF.
- Check source credibility and domain reputation if a URL is provided.
- Look for clickbait indicators in the title and content patterns.

Return ONLY a valid JSON object matching the requested schema.
`
});

const aiNewsAnalysisFlow = ai.defineFlow(
  {
    name: 'aiNewsAnalysisFlow',
    inputSchema: AiNewsAnalysisInputSchema,
    outputSchema: AiNewsAnalysisOutputSchema,
  },
  async (input) => {
    const { output } = await explainNewsAnalysisPrompt(input);
    if (!output) throw new Error('AI failed to generate a response.');
    return output;
  }
);

export async function generateAiNewsAnalysis(
  input: AiNewsAnalysisInput
): Promise<AiNewsAnalysisOutput> {
  return aiNewsAnalysisFlow(input);
}

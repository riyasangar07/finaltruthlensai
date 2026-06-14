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
  inputType: z.string().describe('The type of input content (e.g., "text", "url").'),
});
export type AiNewsAnalysisInput = z.infer<typeof AiNewsAnalysisInputSchema>;

const AiNewsAnalysisOutputSchema = z.object({
  verdict: z.enum(['Likely True', 'Likely Fake', 'Misleading', 'Unverified', 'Satire/Opinion']).describe('The classification of the news content.'),
  confidenceScore: z.number().min(0).max(100).describe('Confidence level from 0-100.'),
  summary: z.string().describe('A short 2-3 line summary of the news claim.'),
  explanation: z.string().describe('Detailed explanation of why this verdict was reached.'),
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
  prompt: `You are a professional fact-checking and media literacy assistant. Analyze the given news text carefully. 

Classify it as Likely True, Likely Fake, Misleading, Unverified, or Satire/Opinion. Do not give random answers. Base your decision on:
- Credibility signals (citations, official sources)
- Emotional language (sensationalism, outrage)
- Source quality (known publishers vs unknown)
- Evidence (verifiable facts vs vague claims)
- Dates, names, and specific locations
- Exaggeration and "too good/bad to be true" patterns
- Missing context
- Logical consistency

If there is not enough evidence or the claim is too vague to verify in real-time without external database access, choose "Unverified" instead of guessing.

Return ONLY a valid JSON object matching the requested schema.

Content to analyze:
{{{inputText}}}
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

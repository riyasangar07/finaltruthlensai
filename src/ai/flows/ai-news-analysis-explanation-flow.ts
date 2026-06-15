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
  prompt: `You are a professional fact-checking and media literacy assistant.

Analyze the following content.

Input type: {{{inputType}}}
Input text: {{{inputText}}}
Input URL: {{{inputUrl}}}
File name: {{{inputFileName}}}
Source domain: {{{sourceDomain}}}
Article Title: {{{articleTitle}}}

Your task:
Classify the content as one of:
- Likely True
- Likely Fake
- Misleading
- Unverified
- Satire/Opinion

Rules:
- Do not assume content is true just because it comes from a URL or PDF.
- Check source credibility, evidence, dates, author, emotional language, exaggeration, missing context, and logical consistency.
- If there is not enough evidence, choose Unverified.
- Return only valid JSON.
- Do not include markdown tags (like \`\`\`json).
- Do not include explanations outside JSON.

Return JSON in exactly this structure:

{
  "verdict": "Unverified",
  "confidenceScore": 60,
  "summary": "Short summary of the claim.",
  "explanation": "Clear explanation of why this verdict was selected.",
  "sourceAnalysis": "Short analysis of the source, file, URL, or text quality.",
  "evidenceSignals": ["signal 1", "signal 2"],
  "redFlags": ["red flag 1", "red flag 2"],
  "factCheckChecklist": ["check 1", "check 2"],
  "recommendation": "Simple advice for the user."
}

Important:
Base your decision on verifiable patterns. Look for known media organizations, official government statements, or lack thereof. Check for emotional manipulation and sensationalist phrasing.`
});

const aiNewsAnalysisFlow = ai.defineFlow(
  {
    name: 'aiNewsAnalysisFlow',
    inputSchema: AiNewsAnalysisInputSchema,
    outputSchema: AiNewsAnalysisOutputSchema,
  },
  async (input) => {
    // Ensure optional fields are at least empty strings to avoid template issues
    const safeInput = {
      ...input,
      inputUrl: input.inputUrl || '',
      inputFileName: input.inputFileName || '',
      sourceDomain: input.sourceDomain || '',
      articleTitle: input.articleTitle || '',
      articleDescription: input.articleDescription || '',
    };

    const { output } = await explainNewsAnalysisPrompt(safeInput);
    if (!output) throw new Error('AI failed to generate a response.');
    return output;
  }
);

export async function generateAiNewsAnalysis(
  input: AiNewsAnalysisInput
): Promise<AiNewsAnalysisOutput> {
  return aiNewsAnalysisFlow(input);
}

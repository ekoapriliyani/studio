'use server';
/**
 * @fileOverview An AI flow to extract the total amount from a receipt.
 *
 * - extractTotal - A function that handles the amount extraction process.
 * - ExtractTotalInput - The input type for the extractTotal function.
 * - ExtractTotalOutput - The return type for the extractTotal function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExtractTotalInputSchema = z.object({
  receiptDataUri: z
    .string()
    .describe(
      "A photo of a receipt, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ExtractTotalInput = z.infer<typeof ExtractTotalInputSchema>;

const ExtractTotalOutputSchema = z.object({
  total: z.number().describe('The total amount found on the receipt. Just the number, no currency symbols.'),
});
export type ExtractTotalOutput = z.infer<typeof ExtractTotalOutputSchema>;

export async function extractTotal(input: ExtractTotalInput): Promise<ExtractTotalOutput> {
  return extractTotalFlow(input);
}

const prompt = ai.definePrompt({
  name: 'extractTotalPrompt',
  input: {schema: ExtractTotalInputSchema},
  output: {schema: ExtractTotalOutputSchema},
  prompt: `You are an expert at reading receipts and finding the total amount.

You will use be provided with an image of a receipt. Find the total amount and return it.

Receipt: {{media url=receiptDataUri}}`,
});

const extractTotalFlow = ai.defineFlow(
  {
    name: 'extractTotalFlow',
    inputSchema: ExtractTotalInputSchema,
    outputSchema: ExtractTotalOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

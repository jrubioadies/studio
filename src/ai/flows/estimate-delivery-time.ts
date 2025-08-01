'use server';

/**
 * @fileOverview An AI agent for estimating delivery times in Boadilla based on real-time traffic and driver availability.
 *
 * - estimateDeliveryTime - A function that estimates the delivery time.
 * - EstimateDeliveryTimeInput - The input type for the estimateDeliveryTime function.
 * - EstimateDeliveryTimeOutput - The return type for the estimateDeliveryTime function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EstimateDeliveryTimeInputSchema = z.object({
  orderSummary: z
    .string()
    .describe('A summary of the order, including items and quantities.'),
  deliveryAddress: z.string().describe('The delivery address in Boadilla.'),
});
export type EstimateDeliveryTimeInput = z.infer<typeof EstimateDeliveryTimeInputSchema>;

const EstimateDeliveryTimeOutputSchema = z.object({
  estimatedTime: z
    .string()
    .describe(
      'The estimated delivery time, including a time range (e.g., 30-40 minutes) and any potential delays.'
    ),
});
export type EstimateDeliveryTimeOutput = z.infer<typeof EstimateDeliveryTimeOutputSchema>;

export async function estimateDeliveryTime(
  input: EstimateDeliveryTimeInput
): Promise<EstimateDeliveryTimeOutput> {
  return estimateDeliveryTimeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'estimateDeliveryTimePrompt',
  input: {schema: EstimateDeliveryTimeInputSchema},
  output: {schema: EstimateDeliveryTimeOutputSchema},
  prompt: `You are a delivery time estimator for Boadilla. Consider real-time traffic conditions and driver availability.

  Order Summary: {{{orderSummary}}}
  Delivery Address: {{{deliveryAddress}}}

  Provide an estimated delivery time:
  `,
});

const estimateDeliveryTimeFlow = ai.defineFlow(
  {
    name: 'estimateDeliveryTimeFlow',
    inputSchema: EstimateDeliveryTimeInputSchema,
    outputSchema: EstimateDeliveryTimeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

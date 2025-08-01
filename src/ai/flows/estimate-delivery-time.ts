'use server';

/**
 * @fileOverview An AI agent for estimating delivery times in Boadilla based on real-time traffic and driver availability.
 *
 * - estimateDeliveryTime - A function that estimates the delivery time.
 * - EstimateDeliveryTimeInput - The input type for the estimateDeliveryTime function.
 * - EstimateDeliveryTimeOutput - The return type for the estimateDeliveryTime function.
 */

import {ai} from '@/ai/genkit';
import {getTravelTime} from '@/services/traffic-service';
import {z} from 'genkit';

const EstimateDeliveryTimeInputSchema = z.object({
  orderSummary: z
    .string()
    .describe('A summary of the order, including items and quantities.'),
  deliveryAddress: z.string().describe('The delivery address in Boadilla.'),
});
export type EstimateDeliveryTimeInput = z.infer<
  typeof EstimateDeliveryTimeInputSchema
>;

const EstimateDeliveryTimeOutputSchema = z.object({
  estimatedTime: z
    .string()
    .describe(
      'The estimated delivery time, including a time range (e.g., 30-40 minutes) and any potential delays.'
    ),
});
export type EstimateDeliveryTimeOutput = z.infer<
  typeof EstimateDeliveryTimeOutputSchema
>;

const travelTimeTool = ai.defineTool(
  {
    name: 'getTravelTime',
    description:
      'Gets the estimated travel time in minutes between two locations, considering real-time traffic.',
    inputSchema: z.object({
      origin: z.string(),
      destination: z.string(),
    }),
    outputSchema: z.object({
      minutes: z.number(),
    }),
  },
  async input => ({
    minutes: await getTravelTime(input.origin, input.destination),
  })
);

export async function estimateDeliveryTime(
  input: EstimateDeliveryTimeInput
): Promise<EstimateDeliveryTimeOutput> {
  return estimateDeliveryTimeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'estimateDeliveryTimePrompt',
  input: {schema: EstimateDeliveryTimeInputSchema},
  output: {schema: EstimateDeliveryTimeOutputSchema},
  tools: [travelTimeTool],
  prompt: `You are a delivery time estimator for a small box delivery service in Boadilla del Monte, Madrid.

Your task is to provide a realistic delivery time estimate.

Follow these steps:
1. Use the 'getTravelTime' tool to find out the driving time from the store to the customer's address. The store is located at "Calle comunidad de madrid 70, Boadilla del Monte".
2. Add 10-15 minutes to the travel time to account for order preparation and assigning a driver.
3. Present the final estimated time to the user as a time range (e.g., "25-30 minutes").

Order Summary: {{{orderSummary}}}
Delivery Address: {{{deliveryAddress}}}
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

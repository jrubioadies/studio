
'use server';
/**
 * @fileOverview A flow for sending a receipt to a customer.
 *
 * This file defines a Genkit flow that takes order details and "sends" a receipt.
 * In this implementation, it simulates the action by logging the details to the console.
 * It's designed to be easily replaceable with a real email-sending service.
 */

import { ai } from '@/ai/genkit';
import type { OrderDetails } from '@/types';
import { z } from 'zod';

// Define Zod schemas that match the TypeScript types for validation.
// These are not exported as per 'use server' constraints.
const ProductSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  price: z.number(),
  image: z.string(),
  color: z.string(),
  colorHex: z.string(),
});

const CartItemSchema = z.object({
  product: ProductSchema,
  quantity: z.number(),
});

// The input for our flow will be the full order details.
// It must be serializable, so we pass dates as ISO strings.
const SendReceiptInputSchema = z.object({
  ticketNumber: z.string(),
  purchaseDate: z.string(), // ISO string
  items: z.array(CartItemSchema),
  subtotal: z.number(),
  iva: z.number(),
  total: z.number(),
  contactInfo: z.string(),
});

// The output will be a simple success message.
const SendReceiptOutputSchema = z.object({
  success: z.boolean(),
  message: z.string(),
});
type SendReceiptOutput = z.infer<typeof SendReceiptOutputSchema>;


// Exported wrapper function that calls the Genkit flow. This is the only export.
export async function sendReceipt(input: OrderDetails): Promise<SendReceiptOutput> {
  // We need to convert the Date object to a string for Zod compatibility,
  // as the flow expects serializable data.
  const flowInput = {
    ...input,
    purchaseDate: input.purchaseDate.toISOString(),
  };
  return sendReceiptFlow(flowInput);
}

// Define the Genkit flow.
const sendReceiptFlow = ai.defineFlow(
  {
    name: 'sendReceiptFlow',
    inputSchema: SendReceiptInputSchema,
    outputSchema: SendReceiptOutputSchema,
  },
  async (orderDetails) => {
    // Manually parse the date string into a Date object inside the flow.
    const purchaseDate = new Date(orderDetails.purchaseDate);

    console.log('============================================');
    console.log('SIMULATING SENDING RECEIPT VIA EMAIL');
    console.log('============================================');
    console.log(`To: ${orderDetails.contactInfo}`);
    console.log(`Subject: Your Boadilla Box Delivery Receipt #${orderDetails.ticketNumber}`);
    console.log('--------------------------------------------');
    console.log('Dear Customer,');
    console.log('');
    console.log('Thank you for your purchase. Here are your order details:');
    console.log('');
    console.log(`Receipt: #${orderDetails.ticketNumber}`);
    console.log(`Date: ${purchaseDate.toLocaleString()}`);
    console.log('');
    console.log('Items:');
    orderDetails.items.forEach(item => {
        console.log(`  - ${item.quantity} x ${item.product.name} @ $${item.product.price.toFixed(2)}`);
    });
    console.log('');
    console.log(`Subtotal: $${orderDetails.subtotal.toFixed(2)}`);
    console.log(`IVA (21%): $${orderDetails.iva.toFixed(2)}`);
    console.log(`Total: $${orderDetails.total.toFixed(2)}`);
    console.log('--------------------------------------------');
    
    // In a real-world scenario, you would integrate an email service here.
    // For example, using Nodemailer, SendGrid, or Resend.
    // await sendEmail(orderDetails);

    return {
      success: true,
      message: `Receipt for order ${orderDetails.ticketNumber} successfully sent to ${orderDetails.contactInfo}.`,
    };
  }
);

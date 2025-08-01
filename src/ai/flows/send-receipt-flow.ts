
'use server';
/**
 * @fileOverview A flow for sending a receipt to a customer using Resend.
 *
 * This file defines a Genkit flow that takes order details, generates an HTML receipt,
 * and uses a tool to send it via email.
 */

import { ai } from '@/ai/genkit';
import { sendEmailTool } from '@/ai/tools/send-email-tool';
import type { OrderDetails } from '@/types';
import { z } from 'zod';

// Zod schemas for validation, matching TypeScript types.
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

const SendReceiptInputSchema = z.object({
  ticketNumber: z.string(),
  purchaseDate: z.string(), // ISO string
  items: z.array(CartItemSchema),
  subtotal: z.number(),
  iva: z.number(),
  total: z.number(),
  contactInfo: z.string().email(),
});

const SendReceiptOutputSchema = z.object({
  success: z.boolean(),
  message: z.string(),
});
type SendReceiptOutput = z.infer<typeof SendReceiptOutputSchema>;

// Exported wrapper function to be called from the application.
export async function sendReceipt(input: OrderDetails): Promise<SendReceiptOutput> {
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
    tools: [sendEmailTool], // Make the email tool available to the flow
  },
  async (orderDetails) => {
    const purchaseDate = new Date(orderDetails.purchaseDate);

    // Generate the HTML content for the email
    const receiptHtml = `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <h1 style="color: #1a1a1a;">Boadilla Box Delivery - Receipt</h1>
        <p><strong>Ticket Number:</strong> ${orderDetails.ticketNumber}</p>
        <p><strong>Date:</strong> ${purchaseDate.toLocaleString()}</p>
        <hr>
        <h2>Order Summary</h2>
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr>
              <th style="border-bottom: 1px solid #ddd; padding: 8px; text-align: left;">Item</th>
              <th style="border-bottom: 1px solid #ddd; padding: 8px; text-align: right;">Price</th>
            </tr>
          </thead>
          <tbody>
            ${orderDetails.items.map(item => `
              <tr>
                <td style="padding: 8px;">${item.quantity} x ${item.product.name}</td>
                <td style="padding: 8px; text-align: right;">$${(item.product.price * item.quantity).toFixed(2)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <hr>
        <p style="text-align: right;"><strong>Subtotal:</strong> $${orderDetails.subtotal.toFixed(2)}</p>
        <p style="text-align: right;"><strong>IVA (21%):</strong> $${orderDetails.iva.toFixed(2)}</p>
        <h3 style="text-align: right;"><strong>Total: $${orderDetails.total.toFixed(2)}</strong></h3>
        <hr>
        <p style="text-align: center; color: #777;">Thank you for your purchase!</p>
      </div>
    `;

    // Use the tool to send the email
    await sendEmailTool({
        to: orderDetails.contactInfo,
        subject: `Your Boadilla Box Delivery Receipt #${orderDetails.ticketNumber}`,
        html: receiptHtml,
    });
    
    return {
      success: true,
      message: `Receipt for order ${orderDetails.ticketNumber} successfully sent to ${orderDetails.contactInfo}.`,
    };
  }
);

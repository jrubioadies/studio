
'use server';
/**
 * @fileOverview A Genkit tool for sending emails using the Resend API.
 */

import { ai } from '@/ai/genkit';
import { Resend } from 'resend';
import { z } from 'zod';

// Zod schema for the tool's input
const EmailInputSchema = z.object({
  to: z.string().email().describe('The recipient\'s email address.'),
  subject: z.string().describe('The subject line of the email.'),
  html: z.string().describe('The HTML content of the email body.'),
});

// Define the Genkit tool
export const sendEmailTool = ai.defineTool(
  {
    name: 'sendEmailTool',
    description: 'Sends an email to a specified recipient.',
    inputSchema: EmailInputSchema,
    outputSchema: z.void(), // The tool doesn't need to return anything
  },
  async (input) => {
    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) {
      throw new Error('RESEND_API_KEY is not set in the environment variables.');
    }

    const resend = new Resend(apiKey);

    try {
      await resend.emails.send({
        from: 'Boadilla Box Delivery <onboarding@resend.dev>', // Must be a verified domain on Resend
        to: input.to,
        subject: input.subject,
        html: input.html,
      });
      console.log(`Email sent successfully to ${input.to}`);
    } catch (error) {
      console.error('Failed to send email:', error);
      // Re-throw the error to let the flow know something went wrong
      throw new Error(`Failed to send email to ${input.to}`);
    }
  }
);

'use server';

import {z} from 'zod';
import {estimateDeliveryTime} from '@/ai/flows/estimate-delivery-time';
import type {CartItem} from '@/types';

const schema = z.object({
  deliveryAddress: z
    .string()
    .min(10, {message: 'Please enter a valid address.'}),
});

export type FormState = {
  message: string;
  estimatedTime?: string;
  errors?: {
    deliveryAddress?: string[];
  };
};

export async function getDeliveryEstimate(
  cartItems: CartItem[],
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const validatedFields = schema.safeParse({
    deliveryAddress: formData.get('deliveryAddress'),
  });

  if (!validatedFields.success) {
    return {
      message: 'Validation failed.',
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  if (cartItems.length === 0) {
    return {
      message: 'Your cart is empty. Please add items before estimating delivery.',
    };
  }
  
  const orderSummary = cartItems
    .map(item => `${item.quantity} x ${item.product.name}`)
    .join(', ');

  try {
    const result = await estimateDeliveryTime({
      deliveryAddress: validatedFields.data.deliveryAddress,
      orderSummary: orderSummary,
    });
    return {message: 'Success', estimatedTime: result.estimatedTime};
  } catch (error) {
    console.error(error);
    return {
      message:
        'An error occurred while estimating delivery time. Please try again.',
    };
  }
}

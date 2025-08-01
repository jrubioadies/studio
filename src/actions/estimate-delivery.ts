'use server';

import {z} from 'zod';
import type {CartItem} from '@/types';
import { getTravelTime } from '@/services/traffic-service';

const schema = z.object({
  deliveryAddress: z
    .string()
    .min(10, {message: 'Please enter a valid address.'}),
});

export type FormState = {
  message: string;
  mapUrl?: string;
  travelTime?: number;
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
  
  const storeAddress = "Calle comunidad de madrid 70, Boadilla del Monte";
  const displayOrigin = "Boxes Boadilla";
  const destinationAddress = validatedFields.data.deliveryAddress;
  
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    return {
        message: "Google Maps API key is not configured. Please contact support."
    }
  }

  const travelTime = await getTravelTime(storeAddress, destinationAddress);

  const mapUrl = `https://www.google.com/maps/embed/v1/directions?key=${apiKey}&origin=${encodeURIComponent(displayOrigin)}&destination=${encodeURIComponent(destinationAddress)}`;

  return { message: 'Success', mapUrl, travelTime };
}

'use client';

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetDescription,
  SheetFooter
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCart } from '@/hooks/use-cart';
import type { ReactNode } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { getDeliveryEstimate } from '@/actions/estimate-delivery';
import { CreditCard, Loader2, MapPin, Sparkles, User, Calendar, Lock, Clock } from 'lucide-react';
import { Separator } from './ui/separator';

const initialState = {
  message: '',
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          <span>Calculating...</span>
        </>
      ) : (
        <>
          <Sparkles className="mr-2 h-4 w-4" />
          <span>Show Delivery Route</span>
        </>
      )}
    </Button>
  );
}

export function CheckoutSheet({ children }: { children: ReactNode }) {
  const { items, totalPrice } = useCart();
  const getDeliveryEstimateWithCart = getDeliveryEstimate.bind(null, items);
  const [state, formAction] = useFormState(getDeliveryEstimateWithCart, initialState);

  return (
    <Sheet>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="w-full sm:max-w-2xl flex flex-col">
        <SheetHeader className="px-6 pt-6">
          <SheetTitle className="text-2xl font-headline">Checkout</SheetTitle>
          <SheetDescription>
            Review your order, check the delivery route, and complete your purchase.
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className="flex-1">
        <div className="px-6 py-4 space-y-8">
            {/* Order Summary */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Order Summary</h3>
              <div className="space-y-3">
                {items.map(item => (
                  <div key={item.product.id} className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">{item.quantity} x {item.product.name}</span>
                    <span>${(item.product.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <Separator className="my-4" />
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>${totalPrice.toFixed(2)}</span>
              </div>
            </div>

            <Separator />
            
            {/* Delivery Estimation */}
            <div>
              <h3 className="text-lg font-semibold mb-2">Delivery Route</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Enter your address in Boadilla to see the delivery route on the map.
              </p>
              <form action={formAction} className="space-y-4">
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input name="deliveryAddress" placeholder="e.g., Av. Siglo XXI, Boadilla del Monte" className="pl-10" required />
                </div>
                 {state.errors?.deliveryAddress && (
                    <p className="text-sm text-destructive">{state.errors.deliveryAddress[0]}</p>
                )}
                <SubmitButton />
              </form>
              {state.mapUrl && (
                <div className="mt-4 space-y-4">
                  <div className="rounded-lg bg-secondary border border-primary/20 aspect-video overflow-hidden">
                      <iframe
                        width="100%"
                        height="100%"
                        style={{ border: 0 }}
                        loading="lazy"
                        allowFullScreen
                        src={state.mapUrl}>
                      </iframe>
                  </div>
                   {state.travelTime && (
                    <div className="flex items-center justify-center p-3 rounded-lg bg-secondary text-secondary-foreground">
                      <Clock className="mr-3 h-5 w-5 text-primary" />
                      <p className="text-sm font-medium">
                        Estimated Delivery Time: <span className="font-bold text-primary">{state.travelTime} minutes</span>
                      </p>
                    </div>
                  )}
                </div>
              )}
               {state.message && !state.mapUrl && state.message !== "Success" && (
                 <div className="mt-4 p-4 rounded-lg bg-destructive/10">
                    <p className="text-sm font-semibold text-destructive">{state.message}</p>
                </div>
               )}
            </div>

            <Separator />

            {/* Payment */}
            <div>
                <h3 className="text-lg font-semibold mb-4">Payment Information</h3>
                <div className="space-y-4">
                    <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="Name on Card" className="pl-10" />
                    </div>
                    <div className="relative">
                        <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="Card Number" className="pl-10" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input placeholder="MM / YY" className="pl-10" />
                        </div>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input placeholder="CVC" className="pl-10" />
                        </div>
                    </div>
                </div>
            </div>
          </div>
        </ScrollArea>
        <SheetFooter className="px-6 py-4 border-t bg-background">
          <Button size="lg" className="w-full bg-accent hover:bg-accent/90">
            Pay ${totalPrice.toFixed(2)}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

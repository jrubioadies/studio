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
import { CreditCard, Loader2, MapPin, Sparkles, User, Calendar, Lock, Clock, Mail, CheckCircle } from 'lucide-react';
import { Separator } from './ui/separator';
import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useToast } from '@/hooks/use-toast';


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
          <span>Calculando...</span>
        </>
      ) : (
        <>
          <Sparkles className="mr-2 h-4 w-4" />
          <span>Estimar y Guardar</span>
        </>
      )}
    </Button>
  );
}

export function CheckoutSheet({ children }: { children: ReactNode }) {
  const { items, totalPrice, clearCart } = useCart();
  const getDeliveryEstimateWithCart = getDeliveryEstimate.bind(null, items);
  const [state, formAction] = useFormState(getDeliveryEstimateWithCart, initialState);
  const [googlePayClient, setGooglePayClient] = useState<google.payments.api.PaymentsClient | null>(null);
  const { toast } = useToast();
  const googlePayButtonContainer = useRef<HTMLDivElement>(null);


  const onPaymentSuccess = useCallback(() => {
    toast({
      title: 'Payment Successful!',
      description: 'Your order has been placed.',
    });
    clearCart();
    // Here you would typically redirect to an order confirmation page
  }, [toast, clearCart]);


  useEffect(() => {
    if (typeof window !== 'undefined' && window.google) {
      const client = new window.google.payments.api.PaymentsClient({
        environment: 'TEST',
      });
      setGooglePayClient(client);
    }
  }, []);

  const createGooglePayButton = useCallback(() => {
    if (!googlePayClient || !googlePayButtonContainer.current) {
      return;
    }

    const baseRequest = {
      apiVersion: 2,
      apiVersionMinor: 0,
    };

    const allowedPaymentMethods = [
      {
        type: 'CARD',
        parameters: {
          allowedAuthMethods: ['PAN_ONLY', 'CRYPTOGRAM_3DS'],
          allowedCardNetworks: ['MASTERCARD', 'VISA'],
        },
        tokenizationSpecification: {
          type: 'PAYMENT_GATEWAY',
          parameters: {
            gateway: 'example',
            gatewayMerchantId: 'exampleGatewayMerchantId',
          },
        },
      },
    ];

    googlePayClient
      .isReadyToPay(Object.assign({}, baseRequest, { allowedPaymentMethods }))
      .then(function (response) {
        if (response.result && googlePayButtonContainer.current) {
          const button = googlePayClient.createButton({
            onClick: () => {
              const paymentDataRequest = Object.assign({}, baseRequest);
              paymentDataRequest.allowedPaymentMethods = allowedPaymentMethods;
              paymentDataRequest.transactionInfo = {
                totalPriceStatus: 'FINAL',
                totalPrice: totalPrice.toFixed(2),
                currencyCode: 'USD',
                countryCode: 'US',
              };
              paymentDataRequest.merchantInfo = {
                merchantId: '01234567890123456789',
                merchantName: 'Boadilla Box Delivery',
              };
              googlePayClient.loadPaymentData(paymentDataRequest).then(function(paymentData){
                console.log('Payment successful', paymentData);
                onPaymentSuccess();
              }).catch(function(err){
                 console.error('Payment failed', err);
                 toast({
                  variant: "destructive",
                  title: "Payment Failed",
                  description: "There was an error processing your payment.",
                })
              });
            },
            buttonColor: 'default',
            buttonType: 'pay',
          });
          googlePayButtonContainer.current.innerHTML = '';
          googlePayButtonContainer.current.appendChild(button);
        }
      })
      .catch(function (err) {
        console.error('Error checking Google Pay readiness', err);
        if (googlePayButtonContainer.current) {
          googlePayButtonContainer.current.innerHTML = '<p class="text-sm text-destructive">Could not load Google Pay.</p>';
        }
      });
  }, [googlePayClient, totalPrice, onPaymentSuccess, toast]);

  useEffect(() => {
    createGooglePayButton();
  }, [createGooglePayButton]);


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
        <form action={formAction}>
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

             {/* Contact Info */}
             <div>
              <h3 className="text-lg font-semibold mb-4">Contact Information</h3>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input name="contactInfo" placeholder="Email or phone number for confirmation" className="pl-10" required />
                </div>
            </div>

            <Separator />
            
            {/* Delivery Estimation */}
            <div>
              <h3 className="text-lg font-semibold mb-2">Delivery Route</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Enter your address in Boadilla to see the delivery route on the map.
              </p>
              <div className="space-y-4">
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input name="deliveryAddress" placeholder="e.g., Av. Siglo XXI, Boadilla del Monte" className="pl-10" required />
                </div>
                 {state.errors?.deliveryAddress && (
                    <p className="text-sm text-destructive">{state.errors.deliveryAddress[0]}</p>
                )}
                <SubmitButton />
              </div>
              
              {state.message === 'Success' && state.mapUrl && (
                  <div className="mt-4 p-4 rounded-lg bg-green-500/10 border border-green-500/30">
                    <div className="flex items-center gap-3">
                        <CheckCircle className="h-5 w-5 text-green-500" />
                        <p className="text-sm font-semibold text-green-700">
                          Se ha enviado un correo confirmando la dirección.
                        </p>
                    </div>
                  </div>
              )}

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
                <h3 className="text-lg font-semibold mb-4">Payment</h3>
                <div ref={googlePayButtonContainer} id="google-pay-button-container" className="flex justify-center items-center h-14">
                   {/* Google Pay button will be inserted here */}
                   <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
            </div>
          </div>
          </form>
        </ScrollArea>
        <SheetFooter className="px-6 py-4 border-t bg-background">
          <p className="text-xs text-muted-foreground text-center">
            You are in a test environment. No real money will be charged.
          </p>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

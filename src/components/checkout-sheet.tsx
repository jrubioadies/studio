
'use client';

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCart } from '@/hooks/use-cart';
import type { ReactNode } from 'react';
import { useActionState, useEffect, useState, useCallback, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import { getDeliveryEstimate } from '@/actions/estimate-delivery';
import { Loader2, MapPin, Sparkles, Mail, CheckCircle } from 'lucide-react';
import { Separator } from './ui/separator';
import React from 'react';
import { useToast } from '@/hooks/use-toast';
import type { OrderDetails, CartItem } from '@/types';
import { sendReceipt } from '@/ai/flows/send-receipt-flow';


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

interface CheckoutFormProps {
    onAddressConfirmed: (mapUrl: string, contactInfo: string) => void;
}

function CheckoutForm({ onAddressConfirmed }: CheckoutFormProps) {
    const [state, formAction] = useActionState(getDeliveryEstimate, initialState);
    
    useEffect(() => {
        if (state.message === 'Success' && state.mapUrl && state.contactInfo) {
            onAddressConfirmed(state.mapUrl, state.contactInfo);
        }
    }, [state, onAddressConfirmed]);

    return (
        <form action={formAction} className="space-y-8">
            <div>
            <h3 className="text-lg font-semibold mb-4">Información de Contacto y Envío</h3>
                <div className="space-y-4">
                    <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input name="contactInfo" placeholder="Email o teléfono para confirmación" className="pl-10" required />
                         {state.errors?.contactInfo && (
                            <p className="text-sm text-destructive mt-1">{state.errors.contactInfo[0]}</p>
                        )}
                    </div>
                    <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input name="deliveryAddress" placeholder="e.g., Av. Siglo XXI, Boadilla del Monte" className="pl-10" required />
                         {state.errors?.deliveryAddress && (
                            <p className="text-sm text-destructive mt-1">{state.errors.deliveryAddress[0]}</p>
                        )}
                    </div>
                    <SubmitButton />
                </div>
            </div>
            
            {state.message === 'Success' && state.mapUrl && state.contactInfo && (
                <div className="mt-4 p-4 rounded-lg bg-green-500/10 border border-green-500/30">
                    <div className="flex items-center gap-3">
                        <CheckCircle className="h-5 w-5 text-green-500" />
                        <p className="text-sm font-semibold text-green-700">
                          Dirección confirmada. Puede proceder al pago.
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
        </form>
    );
}


interface CheckoutSheetProps {
    children: ReactNode;
    onPaymentSuccess: (orderDetails: OrderDetails) => void;
}

export function CheckoutSheet({ children, onPaymentSuccess }: CheckoutSheetProps) {
  const { items, totalPrice, clearCart } = useCart();
  const [googlePayClient, setGooglePayClient] = useState<google.payments.api.PaymentsClient | null>(null);
  const { toast } = useToast();
  const googlePayButtonContainer = useRef<HTMLDivElement>(null);
  const paymentSectionRef = useRef<HTMLDivElement>(null);
  const [isAddressConfirmed, setAddressConfirmed] = useState(false);
  const [confirmedContact, setConfirmedContact] = useState('');
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const handleAddressConfirmed = useCallback((mapUrl: string, contactInfo: string) => {
    setAddressConfirmed(true);
    setConfirmedContact(contactInfo);
    setTimeout(() => {
        paymentSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  }, []);

  const handlePayment = useCallback(async () => {
    const ticketNumber = `BBD-${Date.now().toString().slice(-6)}`;
    const purchaseDate = new Date();
    const subtotal = totalPrice;
    const iva = subtotal * 0.21;
    const total = subtotal + iva;

    const newOrderDetails: OrderDetails = {
        ticketNumber,
        purchaseDate,
        items,
        subtotal,
        iva,
        total,
        contactInfo: confirmedContact,
    };
    
    // Pass order details to parent and close the sheet
    onPaymentSuccess(newOrderDetails);
    setIsSheetOpen(false); // Close the checkout sheet
    clearCart(); // Clear cart after successful payment
        
    // Send receipt in the background
    try {
        const result = await sendReceipt(newOrderDetails);
        if (result.success) {
            toast({
                title: 'Receipt Sent!',
                description: `A confirmation has been sent to ${newOrderDetails.contactInfo}.`,
                variant: 'default'
            });
        } else {
             throw new Error(result.message);
        }
    } catch (error) {
        console.error('Failed to send receipt:', error);
        toast({
            title: 'Receipt Failed',
            description: 'Your order was placed, but we could not send the receipt email.',
            variant: 'destructive'
        });
    }
  }, [toast, items, totalPrice, confirmedContact, onPaymentSuccess, clearCart]);


  useEffect(() => {
    if (typeof window !== 'undefined' && window.google) {
      const client = new window.google.payments.api.PaymentsClient({
        environment: 'TEST',
      });
      setGooglePayClient(client);
    }
  }, []);

  const createGooglePayButton = useCallback(() => {
    if (!googlePayClient || !googlePayButtonContainer.current || !isAddressConfirmed) {
      if(googlePayButtonContainer.current) {
        googlePayButtonContainer.current.innerHTML = '';
      }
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
                totalPrice: (totalPrice * 1.21).toFixed(2),
                currencyCode: 'USD',
                countryCode: 'US',
              };
              paymentDataRequest.merchantInfo = {
                merchantId: '01234567890123456789',
                merchantName: 'Boadilla Box Delivery',
              };
              googlePayClient.loadPaymentData(paymentDataRequest).then(function(paymentData){
                console.log('Payment successful', paymentData);
                handlePayment();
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
  }, [googlePayClient, totalPrice, handlePayment, toast, isAddressConfirmed]);

  useEffect(() => {
    // Reset state when sheet opens
    if (isSheetOpen) {
      setAddressConfirmed(false);
      setConfirmedContact('');
    }
  }, [isSheetOpen]);

  useEffect(() => {
    createGooglePayButton();
  }, [createGooglePayButton]);

  return (
    <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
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
            <div className="p-4 border rounded-lg bg-card space-y-3">
              <h3 className="text-lg font-semibold mb-4">Resumen del pedido</h3>
              <div className="space-y-3">
                {items.map(item => (
                  <div key={item.product.id} className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">{item.quantity} x {item.product.name}</span>
                    <span>${(item.product.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <Separator className="my-4" />
              <div className="flex justify-between font-bold text-base">
                <span>Subtotal</span>
                <span>${totalPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground text-sm">
                <span>IVA (21%)</span>
                <span>${(totalPrice * 0.21).toFixed(2)}</span>
              </div>
              <Separator className="my-2" />
               <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>${(totalPrice * 1.21).toFixed(2)}</span>
              </div>
            </div>

            <Separator />
            
            {items.length > 0 ? (
                <CheckoutForm onAddressConfirmed={handleAddressConfirmed} />
            ) : (
                <p className="text-sm text-muted-foreground text-center">Añade productos a tu cesta para continuar.</p>
            )}

            <Separator />

            <div ref={paymentSectionRef}>
                <h3 className="text-lg font-semibold mb-4">Pago</h3>
                {!isAddressConfirmed && (
                    <p className="text-sm text-muted-foreground text-center">Por favor, confirma tu dirección arriba para habilitar el pago.</p>
                )}
                <div ref={googlePayButtonContainer} id="google-pay-button-container" className="flex justify-center items-center h-14">
                   {isAddressConfirmed && <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />}
                </div>
            </div>
          </div>
          
        </ScrollArea>
        <SheetFooter className="px-6 py-4 border-t bg-background">
          <p className="text-xs text-muted-foreground text-center">
            Estás en un entorno de pruebas. No se cargará dinero real.
          </p>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

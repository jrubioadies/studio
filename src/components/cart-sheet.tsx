'use client';

import {useCart} from '@/hooks/use-cart';
import {Button} from './ui/button';
import {ScrollArea} from './ui/scroll-area';
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from './ui/sheet';
import {Minus, Package, Plus, ShoppingCart, Trash2} from 'lucide-react';
import Image from 'next/image';
import {useState} from 'react';
import {CheckoutSheet} from './checkout-sheet';
import { OrderConfirmation } from './order-confirmation';
import type { OrderDetails } from '@/types';

export function CartSheet() {
  const {
    items,
    totalItems,
    totalPrice,
    updateItemQuantity,
    removeItem,
    isInitialized,
    clearCart,
  } = useCart();
  const [orderDetails, setOrderDetails] = useState<OrderDetails | null>(null);

  const handlePaymentSuccess = (details: OrderDetails) => {
    setOrderDetails(details);
    clearCart();
  };
  
  const handleCloseConfirmation = () => {
    setOrderDetails(null);
  };

  if (orderDetails) {
    return <OrderConfirmation order={orderDetails} onClose={handleCloseConfirmation} />;
  }

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" className="relative">
          <ShoppingCart className="h-5 w-5" />
          <span className="sr-only">Open Cart</span>
          {isInitialized && totalItems > 0 && (
            <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-accent text-accent-foreground text-xs font-bold">
              {totalItems}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="flex w-full flex-col pr-0 sm:max-w-lg">
        <SheetHeader className="px-6 flex flex-row justify-between items-center">
          <SheetTitle>Shopping Cart ({totalItems})</SheetTitle>
          {isInitialized && items.length > 0 && (
            <Button variant="outline" size="sm" onClick={() => clearCart()}>
              <Trash2 className="h-4 w-4 mr-2" />
              Clear Cart
            </Button>
          )}
        </SheetHeader>
        <div className="flex-1 overflow-y-auto">
          {isInitialized && items.length > 0 ? (
            <ScrollArea className="h-full">
              <div className="flex flex-col gap-6 p-6 pr-8">
                {items.map(item => (
                  <div key={item.product.id} className="flex items-start gap-4">
                    <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-md">
                      <Image
                        src={item.product.image}
                        alt={item.product.name}
                        fill
                        className="object-cover"
                        data-ai-hint="chocolate box"
                      />
                    </div>
                    <div className="flex-grow">
                      <h3 className="font-semibold">{item.product.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        ${item.product.price.toFixed(2)}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() =>
                              updateItemQuantity(
                                item.product.id,
                                item.quantity - 1
                              )
                            }
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="w-8 text-center text-sm font-medium">
                            {item.quantity}
                          </span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() =>
                              updateItemQuantity(
                                item.product.id,
                                item.quantity + 1
                              )
                            }
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-muted-foreground hover:text-destructive"
                          onClick={() => removeItem(item.product.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
              <div className="rounded-full bg-secondary p-4">
                <Package className="h-12 w-12 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold">Your cart is empty</h3>
              <p className="text-muted-foreground">
                Add some boxes to get started!
              </p>
            </div>
          )}
        </div>
        {items.length > 0 && (
          <SheetFooter className="bg-background p-6 border-t">
            <div className="w-full space-y-4">
              <div className="flex justify-between text-lg font-semibold">
                <span>Subtotal</span>
                <span>${totalPrice.toFixed(2)}</span>
              </div>
              <CheckoutSheet onPaymentSuccess={handlePaymentSuccess}>
                 <Button size="lg" className="w-full">
                  Proceed to Checkout
                </Button>
              </CheckoutSheet>
            </div>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}

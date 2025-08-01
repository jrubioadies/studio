
'use client';

import { useState, useEffect } from 'react';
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
import { User as UserIcon, LogIn, LogOut, Package, History } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import type { OrderDetails } from '@/types';
import { products } from '@/lib/products';
import { Separator } from './ui/separator';
import { auth } from '@/lib/firebase';
import { GoogleAuthProvider, signInWithRedirect, signOut, onAuthStateChanged, getRedirectResult, type User } from "firebase/auth";

const mockOrders: OrderDetails[] = [
    {
        ticketNumber: 'BBD-A1B2C3',
        purchaseDate: new Date('2024-07-20T10:30:00Z'),
        items: [
            { product: products[0], quantity: 2 },
            { product: products[3], quantity: 1 },
        ],
        subtotal: (products[0].price * 2) + products[3].price,
        iva: ((products[0].price * 2) + products[3].price) * 0.21,
        total: ((products[0].price * 2) + products[3].price) * 1.21,
        contactInfo: 'test@example.com',
    },
    {
        ticketNumber: 'BBD-D4E5F6',
        purchaseDate: new Date('2024-07-15T18:00:00Z'),
        items: [
            { product: products[10], quantity: 1 },
        ],
        subtotal: products[10].price,
        iva: products[10].price * 0.21,
        total: products[10].price * 1.21,
        contactInfo: 'test@example.com',
    },
];


export function ProfileSheet() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    getRedirectResult(auth)
      .catch((error) => {
        console.error("Error getting redirect result:", error);
      });
  }, []);

  const handleGoogleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithRedirect(auth, provider);
    } catch (error) {
      console.error("Error during Google sign-in:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error during sign-out:", error);
    }
  };


  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon">
          <UserIcon className="h-5 w-5" />
          <span className="sr-only">Open Profile</span>
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md flex flex-col">
        <SheetHeader className="px-6 pt-6">
          <SheetTitle className="text-2xl font-headline">
            {loading ? 'Loading...' : user ? `Welcome, ${user.displayName?.split(' ')[0]}` : 'Login'}
          </SheetTitle>
           <SheetDescription>
            {loading ? 'Checking authentication status...' : user ? 'View your order history and manage your account.' : 'Log in to see your order history.'}
          </SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto p-6">
            {user && !loading && (
                <div>
                    <h3 className="text-lg font-semibold mb-4 flex items-center"><History className="mr-2 h-5 w-5"/>Order History</h3>
                     <Accordion type="single" collapsible className="w-full">
                        {mockOrders.map((order) => (
                        <AccordionItem value={order.ticketNumber} key={order.ticketNumber}>
                            <AccordionTrigger>
                                <div className="flex justify-between w-full pr-4">
                                    <span className="font-semibold">#{order.ticketNumber}</span>
                                    <span className="text-muted-foreground">{order.purchaseDate.toLocaleDateString()}</span>
                                    <span className="font-bold">${order.total.toFixed(2)}</span>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent>
                                <div className="p-4 border rounded-lg bg-card space-y-3">
                                    {order.items.map(item => (
                                    <div key={item.product.id} className="flex justify-between items-center text-sm">
                                        <span className="text-muted-foreground">{item.quantity} x {item.product.name}</span>
                                        <span>${(item.product.price * item.quantity).toFixed(2)}</span>
                                    </div>
                                    ))}
                                    <Separator className="my-2" />
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Subtotal</span>
                                        <span>${order.subtotal.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">IVA (21%)</span>
                                        <span>${order.iva.toFixed(2)}</span>
                                    </div>
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                        ))}
                    </Accordion>
                </div>
            )}
            {!user && !loading && (
                 <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
                    <div className="rounded-full bg-secondary p-4">
                        <Package className="h-12 w-12 text-muted-foreground" />
                    </div>
                    <h3 className="text-xl font-semibold">Track your orders</h3>
                    <p className="text-muted-foreground">
                        Log in with your Google account to see past purchases.
                    </p>
                </div>
            )}
            {loading && (
              <div className="flex h-full items-center justify-center">
                <p>Loading user...</p>
              </div>
            )}
        </div>
        <SheetFooter className="px-6 py-4 border-t bg-background">
            {user ? (
                <Button variant="outline" className="w-full" onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Log Out
                </Button>
            ) : (
                <Button className="w-full" onClick={handleGoogleLogin} disabled={loading}>
                    <LogIn className="mr-2 h-4 w-4" />
                    Sign in with Google
                </Button>
            )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

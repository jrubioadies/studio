
'use client';

import type { OrderDetails } from '@/types';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import { Download, MailCheck } from 'lucide-react';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from './ui/sheet';
import { ScrollArea } from './ui/scroll-area';

interface OrderConfirmationProps {
    order: OrderDetails;
    onClose: () => void;
}

export function OrderConfirmation({ order, onClose }: OrderConfirmationProps) {

    const handleDownload = () => {
        const ticketLines = [
            `Boadilla Box Delivery - Receipt`,
            `=================================`,
            `Ticket Number: ${order.ticketNumber}`,
            `Date: ${order.purchaseDate.toLocaleString()}`,
            `Contact: ${order.contactInfo}`,
            `=================================`,
            `Items:`,
            ...order.items.map(item => `  - ${item.quantity} x ${item.product.name} @ $${item.product.price.toFixed(2)} = $${(item.quantity * item.product.price).toFixed(2)}`),
            `---------------------------------`,
            `Subtotal: $${order.subtotal.toFixed(2)}`,
            `IVA (21%): $${order.iva.toFixed(2)}`,
            `Total: $${order.total.toFixed(2)}`,
            `=================================`,
            `Thank you for your purchase!`
        ];

        const ticketText = ticketLines.join('\n');
        const blob = new Blob([ticketText], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `receipt-${order.ticketNumber}.txt`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        onClose(); // Close the sheet after download starts
    };

    return (
       <Sheet open={true} onOpenChange={(open) => { if(!open) onClose() }}>
        <SheetContent className="w-full sm:max-w-2xl flex flex-col">
            <SheetHeader className="px-6 pt-6">
                <SheetTitle className="text-2xl font-headline">Order Confirmed!</SheetTitle>
                <SheetDescription>
                    Thank you for your purchase. Here is your receipt.
                </SheetDescription>
            </SheetHeader>
            <ScrollArea className="flex-1">
                <div className="p-6 space-y-6">
                    <div className="text-center">
                        <h2 className="text-xl font-semibold">Receipt: {order.ticketNumber}</h2>
                        <p className="text-sm text-muted-foreground">{order.purchaseDate.toLocaleString()}</p>
                    </div>

                    <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/30">
                        <div className="flex items-center gap-3">
                            <MailCheck className="h-5 w-5 text-green-500" />
                            <p className="text-sm font-semibold text-green-700">
                                A receipt has been sent to {order.contactInfo}.
                            </p>
                        </div>
                    </div>
                    
                    <div className="p-4 border rounded-lg bg-card space-y-3">
                        <h3 className="font-semibold text-lg mb-2">Order Summary</h3>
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
                        <Separator className="my-2" />
                        <div className="flex justify-between font-bold text-base">
                            <span>Total</span>
                            <span>${order.total.toFixed(2)}</span>
                        </div>
                    </div>
                </div>
            </ScrollArea>
            <SheetFooter className="px-6 py-4 border-t bg-background flex flex-row gap-4">
                <Button onClick={handleDownload} className="w-full">
                    <Download className="mr-2 h-4 w-4" />
                    Download Receipt
                </Button>
                <Button variant="outline" className="w-full" onClick={onClose}>OK</Button>
            </SheetFooter>
        </SheetContent>
      </Sheet>
    );
}

    
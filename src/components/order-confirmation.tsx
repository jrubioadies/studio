
'use client';

import type { OrderDetails } from '@/types';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import { Download, MailCheck } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface OrderConfirmationProps {
    order: OrderDetails;
    onClose: () => void;
}

export function OrderConfirmation({ order, onClose }: OrderConfirmationProps) {

    const handleDownload = () => {
        const receiptElement = document.getElementById('receipt-content');
        if (!receiptElement) return;

        // Temporarily change text color to black for PDF generation
        const originalColor = receiptElement.style.color;
        receiptElement.style.color = 'black';

        html2canvas(receiptElement, { scale: 2, backgroundColor: '#ffffff' }).then(canvas => {
            // Restore original color
            receiptElement.style.color = originalColor;
            
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4'); // A4 size page of PDF
            
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            
            const canvasWidth = canvas.width;
            const canvasHeight = canvas.height;
            
            const ratio = canvasWidth / canvasHeight;
            const widthInPdf = pdfWidth;
            const heightInPdf = widthInPdf / ratio;

            // if height is greater than pdfHeight, it will be cropped.
            // so we'll check and scale it if needed.
            let finalHeight = heightInPdf;
            if (heightInPdf > pdfHeight) {
                finalHeight = pdfHeight;
            }

            pdf.addImage(imgData, 'PNG', 0, 0, widthInPdf, finalHeight);
            pdf.save(`receipt-${order.ticketNumber}.pdf`);
        });
    };

    return (
        <Dialog open={true} onOpenChange={(open) => { if(!open) onClose() }}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-2xl text-center font-headline">Order Confirmed!</DialogTitle>
                    <DialogDescription className="text-center">
                        Thank you for your purchase. Here is a summary of your order.
                    </DialogDescription>
                </DialogHeader>
                
                <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/30">
                    <div className="flex items-center gap-3">
                        <MailCheck className="h-5 w-5 text-green-500" />
                        <p className="text-sm font-semibold text-green-700">
                            A receipt has been sent to {order.contactInfo}.
                        </p>
                    </div>
                </div>

                <div id="receipt-content" className="p-6 bg-background">
                    <div className="space-y-4">
                        <div className="text-center">
                            <h3 className="text-lg font-semibold">Receipt: {order.ticketNumber}</h3>
                            <p className="text-sm text-muted-foreground">{order.purchaseDate.toLocaleString()}</p>
                        </div>
                        <div className="border rounded-lg p-4 space-y-2">
                            {order.items.map(item => (
                                <div key={item.product.id} className="flex justify-between items-center text-sm">
                                    <span className="text-muted-foreground">{item.quantity} x {item.product.name}</span>
                                    <span>${(item.product.price * item.quantity).toFixed(2)}</span>
                                </div>
                            ))}
                            <Separator />
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Subtotal</span>
                                <span>${order.subtotal.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">IVA (21%)</span>
                                <span>${order.iva.toFixed(2)}</span>
                            </div>
                            <Separator />
                            <div className="flex justify-between font-bold text-base">
                                <span>Total</span>
                                <span>${order.total.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                </div>


                <DialogFooter className="sm:justify-between pt-4 flex-row space-x-2">
                     <Button onClick={handleDownload} variant="outline" className="w-full">
                        <Download className="mr-2 h-4 w-4" />
                        Download PDF
                    </Button>
                    <Button onClick={onClose} className="w-full">
                        OK
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

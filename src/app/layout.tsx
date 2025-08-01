import type {Metadata} from 'next';
import './globals.css';
import {CartProvider} from '@/components/cart-provider';
import {ProductProvider} from '@/components/product-provider';
import {Toaster} from '@/components/ui/toaster';
import {cn} from '@/lib/utils';
import Script from 'next/script';

export const metadata: Metadata = {
  title: 'Boadilla Box Delivery',
  description: 'Fast delivery for small packages in Boadilla.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@600;700&display=swap"
          rel="stylesheet"
        ></link>
      </head>
      <body className={cn('font-body antialiased min-h-screen')}>
        <Script
          src="https://pay.google.com/gp/p/js/pay.js"
          strategy="lazyOnload"
        />
        <ProductProvider>
          <CartProvider>
            {children}
            <Toaster />
          </CartProvider>
        </ProductProvider>
      </body>
    </html>
  );
}

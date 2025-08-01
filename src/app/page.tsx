'use client';

import ProductCard from '@/components/product-card';
import SiteHeader from '@/components/site-header';
import { useProducts } from '@/hooks/use-products';

export default function Home() {
  const { products } = useProducts();
  
  // Only show products that do not have a placeholder image
  const visibleProducts = Array.isArray(products) 
    ? products.filter(p => p.image && !p.image.startsWith('https://placehold.co'))
    : [];

  return (
    <div className="flex flex-col min-h-screen">
      <SiteHeader />
      <main className="flex-1">
        <section className="w-full py-12 md:py-16 lg:py-20">
          <div className="container px-4 md:px-6">
            <div className="text-center mb-12">
              <h1 className="text-4xl md:text-5xl font-headline font-bold mb-2 tracking-tight">
                Boadilla Box Delivery
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Select your favorite boxes. Fast delivery in the Boadilla area.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {visibleProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      </main>
      <footer className="py-6 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} Boadilla Box Delivery. All Rights Reserved.
      </footer>
    </div>
  );
}


'use client';

import type {Product} from '@/types';
import Image from 'next/image';
import {useState} from 'react';
import {Button} from '@/components/ui/button';
import {Card, CardContent, CardFooter, CardHeader, CardTitle} from '@/components/ui/card';
import {useCart} from '@/hooks/use-cart';
import {useToast} from '@/hooks/use-toast';
import {Minus, Plus, ShoppingCart} from 'lucide-react';
import {cn} from '@/lib/utils';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({product}: ProductCardProps) {
  const [quantity, setQuantity] = useState(1);
  const {addItem} = useCart();
  const {toast} = useToast();

  const handleAddToCart = () => {
    addItem(product, quantity);
    toast({
      title: 'Added to cart',
      description: `${quantity} x ${product.name} added to your cart.`,
    });
    setQuantity(1);
  };
  
  const handleImageClick = () => {
    addItem(product, 1);
    toast({
      title: 'Added to cart',
      description: `1 x ${product.name} added to your cart.`,
    });
  };

  return (
    <Card className="flex flex-col overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
      <CardHeader className="p-0">
        <div className="aspect-square relative cursor-pointer" onClick={handleImageClick}>
          <Image
            src={product.image}
            alt={product.name}
            fill
            className="object-cover"
            data-ai-hint="chocolate box"
          />
           <div className="absolute top-2 right-2 h-6 w-6 rounded-full" style={{backgroundColor: product.colorHex}} />
        </div>
        <div className="p-4">
        <CardTitle className="text-xl font-headline tracking-tight">{product.name}</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="flex-grow p-4 pt-0">
        <p className="text-muted-foreground">{product.description}</p>
      </CardContent>
      <CardFooter className="flex flex-col items-start gap-4 p-4 pt-0">
        <p className="text-2xl font-semibold font-headline">
          ${product.price.toFixed(2)}
        </p>
        <div className="flex w-full items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => setQuantity(q => Math.max(1, q - 1))}
            >
              <Minus className="h-4 w-4" />
            </Button>
            <span className="w-10 text-center font-bold">{quantity}</span>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => setQuantity(q => q + 1)}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <Button onClick={handleAddToCart} className="flex-1">
            <ShoppingCart className="mr-2 h-4 w-4" />
            Add to Cart
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}

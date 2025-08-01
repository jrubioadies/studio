
'use client';

import type {Product} from '@/types';
import Image from 'next/image';
import {useState, useRef, useEffect} from 'react';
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
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Pre-load the audio element on the client side.
    audioRef.current = new Audio('https://actions.google.com/sounds/v1/coins/coin_drop.ogg');
  }, []);

  const playSound = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(error => {
        // Autoplay was prevented.
        console.error("Audio playback failed:", error);
      });
    }
  };

  const handleAddToCart = () => {
    playSound();
    addItem(product, quantity);
    toast({
      title: 'Added to cart',
      description: `${quantity} x ${product.name} added to your cart.`,
    });
    setQuantity(1);
  };
  
  const handleImageClick = () => {
    playSound();
    addItem(product, 1);
    toast({
      title: 'Added to cart',
      description: `1 x ${product.name} added to your cart.`,
    });
  };

  return (
    <Card 
      className="flex flex-col overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
    >
      <CardHeader className="p-0">
        <div className="aspect-square relative cursor-pointer" onClick={handleImageClick}>
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 17vw"
            className="object-cover"
            data-ai-hint="chocolate box"
          />
           <div className="absolute top-2 right-2 h-6 w-6 rounded-full" style={{backgroundColor: product.colorHex}} />
        </div>
        <div className="p-3">
        <CardTitle className="text-base font-headline tracking-tight h-10 line-clamp-2">{product.name}</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="flex-grow p-3 pt-0">
        <p className="text-muted-foreground text-sm line-clamp-2 h-10">{product.description}</p>
      </CardContent>
      <CardFooter className="flex flex-col items-start gap-3 p-3 pt-0">
        <p className="text-xl font-semibold font-headline">
          ${product.price.toFixed(2)}
        </p>
        <div className="flex w-full items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => setQuantity(q => Math.max(1, q - 1))}
            >
              <Minus className="h-4 w-4" />
            </Button>
            <span className="w-8 text-center font-bold text-sm">{quantity}</span>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => setQuantity(q => q + 1)}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <Button onClick={handleAddToCart} size="sm" className="flex-1">
            <ShoppingCart className="mr-2 h-4 w-4" />
            Add
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}

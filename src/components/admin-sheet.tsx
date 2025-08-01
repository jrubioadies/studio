
'use client';

import { useState, useRef, ChangeEvent } from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Settings, Upload } from 'lucide-react';
import { useProducts } from '@/hooks/use-products';
import type { Product } from '@/types';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';

export function AdminSheet() {
  const { products, updateProduct } = useProducts();
  const [editedProducts, setEditedProducts] = useState<Record<string, Product>>({});
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const { toast } = useToast();

  const handleInputChange = (id: string, field: keyof Product, value: string | number) => {
    const product = products.find(p => p.id === id) ?? editedProducts[id];
    if (product) {
      setEditedProducts(prev => ({
        ...prev,
        [id]: { ...product, ...prev[id], [field]: value },
      }));
    }
  };

  const handleImageChange = (id: string, event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        const product = products.find(p => p.id === id) ?? editedProducts[id];
        if (product) {
          setEditedProducts(prev => ({
            ...prev,
            [id]: { ...product, ...prev[id], image: reader.result as string },
          }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = (id: string) => {
    if (editedProducts[id]) {
      updateProduct(id, editedProducts[id]);
      toast({
        title: 'Product Updated',
        description: `${editedProducts[id].name} has been updated successfully.`,
      });
      setEditedProducts(prev => {
        const newState = { ...prev };
        delete newState[id];
        return newState;
      });
    }
  };
  
  const getProductValue = (id: string, field: keyof Product) => {
    return editedProducts[id]?.[field] ?? products.find(p => p.id === id)?.[field] ?? '';
  }

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon">
          <Settings className="h-5 w-5" />
          <span className="sr-only">Open Admin Panel</span>
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full max-w-2xl flex flex-col">
        <SheetHeader>
          <SheetTitle>Admin Panel - Manage Products</SheetTitle>
        </SheetHeader>
        <ScrollArea className="flex-1 -mx-6 px-6">
          <div className="py-4 space-y-8">
            {products.map(p => {
              const product = {...p, ...editedProducts[p.id]};
              return (
              <div key={product.id} className="border p-4 rounded-lg space-y-4">
                <div className="flex gap-4">
                    <div className="w-1/3 space-y-2">
                        <Label>Image</Label>
                        <div className="aspect-square relative rounded-md overflow-hidden border">
                            <Image src={product.image} alt={product.name} fill className="object-cover" />
                        </div>
                        <input
                            type="file"
                            className="hidden"
                            ref={el => (fileInputRefs.current[product.id] = el)}
                            onChange={(e) => handleImageChange(product.id, e)}
                            accept="image/*"
                        />
                        <Button variant="outline" size="sm" className="w-full" onClick={() => fileInputRefs.current[product.id]?.click()}>
                            <Upload className="mr-2 h-4 w-4" />
                            Upload Image
                        </Button>
                    </div>

                    <div className="w-2/3 space-y-4">
                        <div>
                            <Label htmlFor={`name-${product.id}`}>Name</Label>
                            <Input
                            id={`name-${product.id}`}
                            value={product.name}
                            onChange={(e) => handleInputChange(product.id, 'name', e.target.value)}
                            />
                        </div>
                        <div>
                            <Label htmlFor={`price-${product.id}`}>Price ($)</Label>
                            <Input
                            id={`price-${product.id}`}
                            type="number"
                            value={product.price}
                            onChange={(e) => handleInputChange(product.id, 'price', parseFloat(e.target.value) || 0)}
                            />
                        </div>
                    </div>
                </div>

                <div>
                  <Label htmlFor={`description-${product.id}`}>Description</Label>
                  <Textarea
                    id={`description-${product.id}`}
                    value={product.description}
                    onChange={(e) => handleInputChange(product.id, 'description', e.target.value)}
                    rows={3}
                  />
                </div>
                
                <Button onClick={() => handleSave(product.id)} disabled={!editedProducts[product.id]} className="w-full">
                  Save Changes
                </Button>
              </div>
            )})}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}

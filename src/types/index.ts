export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  color: string;
  colorHex: string;
};

export type CartItem = {
  product: Product;
  quantity: number;
};

export type OrderDetails = {
    ticketNumber: string;
    purchaseDate: Date;
    items: CartItem[];
    subtotal: number;
    iva: number;
    total: number;
    contactInfo: string;
}

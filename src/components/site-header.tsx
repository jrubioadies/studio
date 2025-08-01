import {Package, User} from 'lucide-react';
import {CartSheet} from './cart-sheet';
import { AdminSheet } from './admin-sheet';
import { ProfileSheet } from './profile-sheet';

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="mr-4 flex">
          <a href="/" className="flex items-center space-x-2">
            <Package className="h-6 w-6 text-primary" />
            <span className="font-bold font-headline">
              Boadilla Box Delivery
            </span>
          </a>
        </div>
        <div className="flex flex-1 items-center justify-end space-x-2">
          <nav className="flex items-center space-x-1">
            <ProfileSheet />
            <AdminSheet />
            <CartSheet />
          </nav>
        </div>
      </div>
    </header>
  );
}

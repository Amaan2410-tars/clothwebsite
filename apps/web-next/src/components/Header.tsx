'use client';

import Link from 'next/link';
import { Search, ShoppingCart, User, Menu } from 'lucide-react';
import { useState } from 'react';
import { useCartStore } from '@/store/cartStore';

export default function Header() {
  const [searchQuery, setSearchQuery] = useState('');
  const cartItemCount = useCartStore((state) => state.itemCount);

  return (
    <header className="sticky top-0 z-50 bg-white shadow-md">
      <div className="container mx-auto px-4">
        {/* Top bar */}
        <div className="flex items-center justify-between py-3 border-b">
          <Link href="/" className="text-2xl font-bold text-primary-600">
            LittleBigStore
          </Link>
          
          {/* Search bar */}
          <div className="flex-1 max-w-2xl mx-8">
            <div className="relative">
              <input
                type="text"
                placeholder="Search for baby products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            </div>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-4">
            <Link href="/account" className="flex items-center gap-2">
              <User className="w-5 h-5" />
              <span className="hidden md:inline">Account</span>
            </Link>
            <Link href="/cart" className="relative flex items-center gap-2">
              <ShoppingCart className="w-5 h-5" />
              {cartItemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-primary-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {cartItemCount}
                </span>
              )}
              <span className="hidden md:inline">Cart</span>
            </Link>
            <button className="md:hidden">
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="hidden md:flex items-center gap-6 py-3">
          <Link href="/categories/clothing" className="hover:text-primary-600">
            Clothing
          </Link>
          <Link href="/categories/diapering" className="hover:text-primary-600">
            Diapering
          </Link>
          <Link href="/categories/feeding" className="hover:text-primary-600">
            Feeding
          </Link>
          <Link href="/categories/toys" className="hover:text-primary-600">
            Toys
          </Link>
          <Link href="/categories/nursery" className="hover:text-primary-600">
            Nursery
          </Link>
          <Link href="/categories/moms" className="hover:text-primary-600">
            Moms
          </Link>
          <Link href="/blog" className="hover:text-primary-600">
            Parenting Blog
          </Link>
          <Link href="/stores" className="hover:text-primary-600">
            Stores
          </Link>
        </nav>
      </div>
    </header>
  );
}


'use client';

import { useQuery } from 'react-query';
import { api } from '@/lib/api';
import ProductCard from '@/components/ProductCard';

interface ProductCarouselProps {
  title: string;
  category?: string;
}

export default function ProductCarousel({ title, category }: ProductCarouselProps) {
  const { data, isLoading } = useQuery(
    ['products', category],
    () => api.getProducts({ limit: 8, category }),
    { enabled: true }
  );

  if (isLoading) {
    return (
      <section className="container mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold mb-6">{title}</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-gray-200 animate-pulse h-64 rounded-lg" />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="container mx-auto px-4 py-8">
      <h2 className="text-2xl font-bold mb-6">{title}</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {data?.products?.map((product: any) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}


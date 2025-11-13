import Link from 'next/link';
import Image from 'next/image';
import { useCartStore } from '@/store/cartStore';

interface ProductCardProps {
  product: {
    id: string;
    title: string;
    price: number;
    mrp: number;
    images: string[];
    rating_average?: number;
    inventory_count?: number;
  };
}

export default function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);
  const discount = Math.round(((product.mrp - product.price) / product.mrp) * 100);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem({
      id: product.id,
      productId: product.id,
      title: product.title,
      price: product.price,
      mrp: product.mrp,
      quantity: 1,
      image: product.images?.[0],
    });
  };

  return (
    <Link href={`/products/${product.id}`} className="block">
      <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
        <div className="relative aspect-square">
          {product.images?.[0] ? (
            <Image
              src={product.images[0]}
              alt={product.title}
              fill
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gray-200 flex items-center justify-center">
              <span className="text-gray-400">No Image</span>
            </div>
          )}
          {discount > 0 && (
            <span className="absolute top-2 left-2 bg-primary-600 text-white text-xs px-2 py-1 rounded">
              {discount}% OFF
            </span>
          )}
        </div>
        <div className="p-4">
          <h3 className="font-medium text-sm mb-2 line-clamp-2">{product.title}</h3>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-lg font-bold">₹{product.price}</span>
            {product.mrp > product.price && (
              <span className="text-sm text-gray-500 line-through">₹{product.mrp}</span>
            )}
          </div>
          {product.rating_average && (
            <div className="flex items-center gap-1 text-sm text-yellow-500 mb-2">
              <span>★</span>
              <span>{product.rating_average.toFixed(1)}</span>
            </div>
          )}
          <button
            onClick={handleAddToCart}
            className="w-full btn btn-primary text-sm mt-2"
            disabled={!product.inventory_count || product.inventory_count === 0}
          >
            {product.inventory_count ? 'Add to Cart' : 'Out of Stock'}
          </button>
        </div>
      </div>
    </Link>
  );
}


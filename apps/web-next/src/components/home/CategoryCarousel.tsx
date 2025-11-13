import Link from 'next/link';

const categories = [
  { name: 'Clothing', slug: 'clothing', icon: '👕' },
  { name: 'Diapering', slug: 'diapering', icon: '🧷' },
  { name: 'Feeding', slug: 'feeding', icon: '🍼' },
  { name: 'Toys', slug: 'toys', icon: '🧸' },
  { name: 'Nursery', slug: 'nursery', icon: '🛏️' },
  { name: 'Moms', slug: 'moms', icon: '👩' },
  { name: 'Safety', slug: 'safety', icon: '🛡️' },
  { name: 'Bath & Care', slug: 'bath-care', icon: '🛁' },
];

export default function CategoryCarousel() {
  return (
    <section className="container mx-auto px-4 py-8">
      <h2 className="text-2xl font-bold mb-6">Shop by Category</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
        {categories.map((category) => (
          <Link
            key={category.slug}
            href={`/categories/${category.slug}`}
            className="flex flex-col items-center p-4 bg-white rounded-lg shadow hover:shadow-lg transition-shadow"
          >
            <span className="text-4xl mb-2">{category.icon}</span>
            <span className="text-sm font-medium text-center">{category.name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}


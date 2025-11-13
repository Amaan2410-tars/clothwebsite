import Image from 'next/image';
import Link from 'next/link';

export default function Hero() {
  return (
    <section className="relative bg-gradient-to-r from-primary-500 to-secondary-500 text-white">
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-2xl">
          <h1 className="text-5xl font-bold mb-6">
            Restock essentials for your little one
          </h1>
          <p className="text-xl mb-8 text-white/90">
            Quick delivery, trusted brands. Everything you need for your baby and kids.
          </p>
          <div className="flex gap-4">
            <Link href="/categories" className="btn btn-primary bg-white text-primary-600 hover:bg-gray-100">
              Shop Now
            </Link>
            <Link href="/app" className="btn btn-secondary bg-white/20 text-white hover:bg-white/30">
              Download App
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}


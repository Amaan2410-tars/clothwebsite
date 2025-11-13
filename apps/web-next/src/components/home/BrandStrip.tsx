const brands = ['Brand A', 'Brand B', 'Brand C', 'Brand D', 'Brand E'];

export default function BrandStrip() {
  return (
    <section className="bg-gray-100 py-8">
      <div className="container mx-auto px-4">
        <h2 className="text-2xl font-bold mb-6 text-center">Trusted Brands</h2>
        <div className="flex justify-center items-center gap-8 flex-wrap">
          {brands.map((brand, i) => (
            <div
              key={i}
              className="bg-white px-8 py-4 rounded-lg shadow hover:shadow-md transition-shadow"
            >
              <span className="text-gray-600 font-medium">{brand}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}


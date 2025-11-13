export default function TrustBadges() {
  return (
    <section className="bg-white py-8 border-t">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div>
            <div className="text-3xl mb-2">🚚</div>
            <h3 className="font-semibold mb-1">Free Shipping</h3>
            <p className="text-sm text-gray-600">On orders above ₹499</p>
          </div>
          <div>
            <div className="text-3xl mb-2">↩️</div>
            <h3 className="font-semibold mb-1">Easy Returns</h3>
            <p className="text-sm text-gray-600">7-day return policy</p>
          </div>
          <div>
            <div className="text-3xl mb-2">🔒</div>
            <h3 className="font-semibold mb-1">Secure Payment</h3>
            <p className="text-sm text-gray-600">100% secure checkout</p>
          </div>
          <div>
            <div className="text-3xl mb-2">⭐</div>
            <h3 className="font-semibold mb-1">Trusted by Parents</h3>
            <p className="text-sm text-gray-600">1M+ happy customers</p>
          </div>
        </div>
      </div>
    </section>
  );
}


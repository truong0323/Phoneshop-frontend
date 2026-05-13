import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import ProductCard from '../components/ui/ProductCard';

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);

  useEffect(() => {
    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
    fetch(`${apiBase}/products?limit=8&sort=created_at_desc`)
      .then(res => res.json())
      .then(data => setFeaturedProducts(data.data || []))
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="flex flex-col gap-12 pb-16">
      {/* Hero Banner */}
      <section className="bg-slate-900 text-white py-20 px-8 text-center">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">Chào mừng đến với PhoneZ</h1>
        <p className="text-slate-400 text-lg mb-8 max-w-2xl mx-auto">Khám phá những mẫu smartphone mới nhất với giá cực kỳ ưu đãi.</p>
        <Link to="/products" className="bg-blue-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-blue-700 transition-colors">
          Mua ngay
        </Link>
      </section>

      {/* Featured Products */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-8 w-full">
        <h2 className="text-2xl font-bold mb-8">Sản phẩm mới nhất</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {featuredProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { ShoppingCart, Star, ChevronRight, TrendingUp, Zap, Heart, ArrowRight } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  price: number;
  original_price: number;
  image_url: string;
  is_new: boolean;
  is_featured: boolean;
  rating: number;
  review_count: number;
  categories: { name: string; slug: string };
}

interface Category {
  id: string;
  name: string;
  slug: string;
  image_url: string;
}

export default function Home() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [featured, setFeatured] = useState<Product[]>([]);
  const [newProducts, setNewProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const [catRes, featRes, newRes] = await Promise.all([
        supabase.from('categories').select('*').order('display_order'),
        supabase.from('products').select('*, categories(name, slug)').eq('is_featured', true).limit(8),
        supabase.from('products').select('*, categories(name, slug)').eq('is_new', true).limit(8),
      ]);
      if (catRes.data) setCategories(catRes.data);
      if (featRes.data) setFeatured(featRes.data);
      if (newRes.data) setNewProducts(newRes.data);
      setLoading(false);
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-orange-200 border-t-orange-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Banner */}
      <div className="relative bg-gradient-to-br from-orange-600 to-orange-800 text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
          <div className="relative z-10 max-w-xl">
            <div className="inline-flex items-center gap-1 bg-white/20 rounded-full px-3 py-1 text-xs font-medium mb-4">
              <Zap className="w-3 h-3" /> New Collection Available
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold mb-4 leading-tight">
              Best Products at Your Doorstep
            </h1>
            <p className="text-orange-100 text-sm sm:text-base mb-6">
              Quality products from clothing to groceries, delivered fast anywhere in Bangladesh.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/category/male-clothing"
                className="inline-flex items-center gap-2 bg-white text-orange-700 px-5 py-2.5 rounded-lg font-semibold text-sm hover:bg-orange-50 transition-colors"
              >
                Shop Now <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 sm:w-96 sm:h-96 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/3" />
      </div>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-8 sm:-mt-12 relative z-10">
        <div className="grid grid-cols-3 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3">
          {categories.map(cat => (
            <Link
              key={cat.id}
              to={`/category/${cat.slug}`}
              className="group bg-white rounded-xl shadow-sm hover:shadow-md transition-all p-2 sm:p-3 text-center"
            >
              <div className="w-12 h-12 sm:w-16 sm:h-16 mx-auto rounded-lg overflow-hidden mb-2">
                <img src={cat.image_url} alt={cat.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
              </div>
              <p className="text-xs sm:text-sm font-medium text-gray-800 leading-tight">{cat.name}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-orange-600" />
            <h2 className="text-lg sm:text-xl font-bold text-gray-900">Featured Products</h2>
          </div>
          <Link to="/category/electronics" className="text-sm text-orange-600 font-medium flex items-center gap-1 hover:underline">
            View All <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {featured.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* New Arrivals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-orange-600" />
            <h2 className="text-lg sm:text-xl font-bold text-gray-900">New Arrivals</h2>
          </div>
          <Link to="/category/male-clothing" className="text-sm text-orange-600 font-medium flex items-center gap-1 hover:underline">
            View All <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {newProducts.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* Promotional Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14">
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl p-6 sm:p-10 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-xl sm:text-2xl font-bold mb-1">Free Delivery on First Order!</h3>
            <p className="text-emerald-100 text-sm">Use code WELCOME at checkout for free shipping</p>
          </div>
          <Link to="/category/groceries" className="bg-white text-emerald-700 px-6 py-2.5 rounded-lg font-semibold text-sm hover:bg-emerald-50 transition-colors shrink-0">
            Order Now
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mb-8">
            <div>
              <h4 className="font-bold text-gray-900 mb-3">Bazarkhata</h4>
              <p className="text-sm text-gray-600">Your trusted online shop in Bangladesh.</p>
            </div>
            <div>
              <h4 className="font-bold text-gray-900 mb-3">Categories</h4>
              <ul className="space-y-1.5">
                {categories.slice(0, 4).map(c => (
                  <li key={c.id}><Link to={`/category/${c.slug}`} className="text-sm text-gray-600 hover:text-orange-600">{c.name}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-gray-900 mb-3">Help</h4>
              <ul className="space-y-1.5">
                <li><Link to="/" className="text-sm text-gray-600 hover:text-orange-600">How to Order</Link></li>
                <li><Link to="/" className="text-sm text-gray-600 hover:text-orange-600">Delivery Info</Link></li>
                <li><Link to="/" className="text-sm text-gray-600 hover:text-orange-600">Returns</Link></li>
                <li><Link to="/" className="text-sm text-gray-600 hover:text-orange-600">Contact Us</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-gray-900 mb-3">Contact</h4>
              <p className="text-sm text-gray-600 mb-1">Phone: 01XXXXXXXXX</p>
              <p className="text-sm text-gray-600">Email: support@bazarkhata.com</p>
            </div>
          </div>
          <div className="border-t border-gray-100 pt-6 text-center text-sm text-gray-500">
            © {new Date().getFullYear()} Bazarkhata. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

function ProductCard({ product }: { product: Product }) {
  const discount = product.original_price ? Math.round((1 - product.price / product.original_price) * 100) : 0;

  return (
    <div className="group bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-100">
      <Link to={`/product/${product.id}`} className="block relative">
        <div className="aspect-square overflow-hidden bg-gray-100">
          <img src={product.image_url} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        </div>
        {product.is_new && (
          <span className="absolute top-2 left-2 bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
            NEW
          </span>
        )}
        {discount > 0 && (
          <span className="absolute top-2 right-2 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
            -{discount}%
          </span>
        )}
        <button className="absolute bottom-2 right-2 w-8 h-8 bg-white rounded-full shadow flex items-center justify-center text-gray-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all">
          <Heart className="w-4 h-4" />
        </button>
      </Link>
      <div className="p-2.5 sm:p-3">
        <Link to={`/product/${product.id}`}>
          <h3 className="text-sm font-medium text-gray-900 line-clamp-2 mb-1 min-h-[2.5rem]">{product.name}</h3>
        </Link>
        <div className="flex items-center gap-1 mb-1.5">
          <div className="flex items-center">
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            <span className="text-xs text-gray-600 ml-0.5">{product.rating}</span>
          </div>
          <span className="text-xs text-gray-400">({product.review_count})</span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-bold text-orange-600">Tk {product.price}</span>
            {product.original_price && product.original_price > product.price && (
              <span className="text-xs text-gray-400 line-through">Tk {product.original_price}</span>
            )}
          </div>
          <Link
            to={`/order/${product.id}`}
            className="w-8 h-8 bg-orange-600 rounded-full flex items-center justify-center text-white hover:bg-orange-700 transition-colors"
          >
            <ShoppingCart className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

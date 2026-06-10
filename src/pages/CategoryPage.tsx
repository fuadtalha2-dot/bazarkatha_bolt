import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Star, Heart, ShoppingCart, ChevronRight, SlidersHorizontal } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  price: number;
  original_price: number;
  image_url: string;
  is_new: boolean;
  rating: number;
  review_count: number;
  categories: { name: string; slug: string };
}

interface Category {
  id: string;
  name: string;
  slug: string;
}

export default function CategoryPage() {
  const { slug } = useParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'price_asc' | 'price_desc' | 'newest'>('newest');

  useEffect(() => {
    const fetchData = async () => {
      if (!slug) return;
      setLoading(true);
      const { data: cat } = await supabase.from('categories').select('*').eq('slug', slug).single();
      if (cat) {
        setCategory(cat);
        const { data: prods } = await supabase
          .from('products')
          .select('*, categories(name, slug)')
          .eq('category_id', cat.id);
        setProducts(prods || []);
      }
      setLoading(false);
    };
    fetchData();
  }, [slug]);

  const sortedProducts = [...products].sort((a, b) => {
    if (sortBy === 'price_asc') return a.price - b.price;
    if (sortBy === 'price_desc') return b.price - a.price;
    return 0;
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-orange-200 border-t-orange-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (!category) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Category not found
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-2 text-sm text-gray-500">
          <Link to="/" className="hover:text-orange-600">Home</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-gray-900">{category.name}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">{category.name}</h1>
            <p className="text-sm text-gray-500 mt-1">{products.length} products found</p>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as any)}
              className="px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 bg-white outline-none focus:border-orange-300"
            >
              <option value="newest">Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {sortedProducts.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <p className="text-lg">No products in this category yet.</p>
            <Link to="/" className="text-orange-600 text-sm font-medium mt-2 inline-block hover:underline">
              Browse other categories
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {sortedProducts.map(p => (
              <div key={p.id} className="group bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-100">
                <Link to={`/product/${p.id}`} className="block relative">
                  <div className="aspect-square overflow-hidden bg-gray-100">
                    <img src={p.image_url} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  </div>
                  {p.is_new && (
                    <span className="absolute top-2 left-2 bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">NEW</span>
                  )}
                  <button className="absolute bottom-2 right-2 w-8 h-8 bg-white rounded-full shadow flex items-center justify-center text-gray-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all">
                    <Heart className="w-4 h-4" />
                  </button>
                </Link>
                <div className="p-2.5 sm:p-3">
                  <Link to={`/product/${p.id}`}>
                    <h3 className="text-sm font-medium text-gray-900 line-clamp-2 mb-1 min-h-[2.5rem]">{p.name}</h3>
                  </Link>
                  <div className="flex items-center gap-1 mb-1.5">
                    <div className="flex items-center">
                      <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                      <span className="text-xs text-gray-600 ml-0.5">{p.rating}</span>
                    </div>
                    <span className="text-xs text-gray-400">({p.review_count})</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-orange-600">Tk {p.price}</span>
                      {p.original_price && p.original_price > p.price && (
                        <span className="text-xs text-gray-400 line-through">Tk {p.original_price}</span>
                      )}
                    </div>
                    <Link to={`/order/${p.id}`} className="w-8 h-8 bg-orange-600 rounded-full flex items-center justify-center text-white hover:bg-orange-700 transition-colors">
                      <ShoppingCart className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Star, Heart, Share2, ChevronRight, ShoppingCart, Minus, Plus, Truck, Shield, RotateCcw } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  original_price: number;
  image_url: string;
  stock: number;
  is_new: boolean;
  rating: number;
  review_count: number;
  category_id: string;
  categories: { name: string; slug: string };
}

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;
      setLoading(true);
      const { data } = await supabase.from('products').select('*, categories(name, slug)').eq('id', id).single();
      if (data) {
        setProduct(data);
        const { data: rel } = await supabase
          .from('products')
          .select('*, categories(name, slug)')
          .eq('category_id', data.category_id)
          .neq('id', id)
          .limit(6);
        setRelated(rel || []);
      }
      setLoading(false);
    };
    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-orange-200 border-t-orange-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Product not found
      </div>
    );
  }

  const discount = product.original_price ? Math.round((1 - product.price / product.original_price) * 100) : 0;
  const total = product.price * quantity;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-2 text-sm text-gray-500">
          <Link to="/" className="hover:text-orange-600">Home</Link>
          <ChevronRight className="w-4 h-4" />
          <Link to={`/category/${product.categories?.slug}`} className="hover:text-orange-600">
            {product.categories?.name}
          </Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-gray-900 truncate">{product.name}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10">
          <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
            <div className="aspect-square">
              <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">{product.name}</h1>
              <div className="flex items-center gap-3 mb-2">
                <div className="flex items-center gap-1 bg-amber-50 px-2 py-1 rounded-lg">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                  <span className="text-sm font-semibold text-amber-700">{product.rating}</span>
                </div>
                <span className="text-sm text-gray-500">{product.review_count} reviews</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-2xl sm:text-3xl font-bold text-orange-600">Tk {product.price}</span>
              {product.original_price && product.original_price > product.price && (
                <span className="text-lg text-gray-400 line-through">Tk {product.original_price}</span>
              )}
              {discount > 0 && (
                <span className="bg-red-100 text-red-600 text-xs font-bold px-2 py-1 rounded-full">Save {discount}%</span>
              )}
            </div>

            <div className="flex items-center gap-2 text-sm text-gray-600">
              {product.stock > 0 ? (
                <span className="text-emerald-600 font-medium">In Stock ({product.stock} available)</span>
              ) : (
                <span className="text-red-600 font-medium">Out of Stock</span>
              )}
            </div>

            <p className="text-sm text-gray-600 leading-relaxed">{product.description}</p>

            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-gray-700">Quantity:</span>
              <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="p-2 hover:bg-gray-50 text-gray-600">
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
                <button onClick={() => setQuantity(quantity + 1)} className="p-2 hover:bg-gray-50 text-gray-600">
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="text-lg font-bold text-gray-900">
              Total: <span className="text-orange-600">Tk {total}</span>
            </div>

            <div className="flex gap-3 pt-2">
              <Link
                to={`/order/${product.id}?qty=${quantity}`}
                className="flex-1 flex items-center justify-center gap-2 bg-orange-600 text-white py-3 rounded-xl font-semibold text-sm hover:bg-orange-700 transition-colors"
              >
                <ShoppingCart className="w-5 h-5" /> Order Now
              </Link>
              <button className="w-12 h-12 border border-gray-200 rounded-xl flex items-center justify-center text-gray-600 hover:bg-gray-50 hover:text-red-500 transition-colors">
                <Heart className="w-5 h-5" />
              </button>
              <button className="w-12 h-12 border border-gray-200 rounded-xl flex items-center justify-center text-gray-600 hover:bg-gray-50 transition-colors">
                <Share2 className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-gray-100">
              <div className="text-center">
                <Truck className="w-6 h-6 mx-auto text-orange-600 mb-1" />
                <p className="text-xs text-gray-600">Fast Delivery</p>
              </div>
              <div className="text-center">
                <Shield className="w-6 h-6 mx-auto text-orange-600 mb-1" />
                <p className="text-xs text-gray-600">Secure Payment</p>
              </div>
              <div className="text-center">
                <RotateCcw className="w-6 h-6 mx-auto text-orange-600 mb-1" />
                <p className="text-xs text-gray-600">Easy Returns</p>
              </div>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-14">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-6">More in {product.categories?.name}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
              {related.map(p => (
                <div key={p.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all">
                  <Link to={`/product/${p.id}`} className="block">
                    <div className="aspect-square overflow-hidden bg-gray-100">
                      <img src={p.image_url} alt={p.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                    </div>
                    <div className="p-2.5">
                      <h3 className="text-sm font-medium text-gray-900 line-clamp-2 mb-1">{p.name}</h3>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-orange-600">Tk {p.price}</span>
                        <Link to={`/order/${p.id}`} className="w-7 h-7 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 hover:bg-orange-600 hover:text-white transition-colors">
                          <ShoppingCart className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { ChevronRight, Phone, User, MapPin, ShoppingBag, Check, ArrowLeft } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  price: number;
  image_url: string;
  description: string;
  categories: { name: string; slug: string };
}

export default function OrderPage() {
  const { productId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(parseInt(searchParams.get('qty') || '1'));
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!productId) return;
      const { data } = await supabase
        .from('products')
        .select('*, categories(name, slug)')
        .eq('id', productId)
        .single();
      if (data) setProduct(data);
    };
    fetchProduct();
  }, [productId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || !mobile.trim()) return;
    setLoading(true);
    const { error } = await supabase.from('orders').insert({
      product_id: product.id,
      customer_name: name.trim(),
      mobile_number: mobile.trim(),
      quantity,
      total_price: product.price * quantity,
      address: address.trim(),
    });
    setLoading(false);
    if (!error) {
      setSuccess(true);
    } else {
      alert('Order failed. Please try again.');
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 text-center max-w-sm w-full">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 text-emerald-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Order Placed!</h2>
          <p className="text-sm text-gray-600 mb-6">
            Thank you {name || 'valued customer'}! We will call you at {mobile} to confirm your order.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-orange-600 text-white px-6 py-2.5 rounded-lg font-semibold text-sm hover:bg-orange-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
        </div>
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
          <span className="text-gray-900 truncate">Order</span>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <ShoppingBag className="w-6 h-6 text-orange-600" /> Place Your Order
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3">
            <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 sm:p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-orange-300 focus:ring-2 focus:ring-orange-100 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Mobile Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="tel"
                    value={mobile}
                    onChange={e => setMobile(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    required
                    className="w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-orange-300 focus:ring-2 focus:ring-orange-100 outline-none"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">We will call you to confirm the order</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Delivery Address
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <textarea
                    value={address}
                    onChange={e => setAddress(e.target.value)}
                    placeholder="Enter your full address (thana, district, etc.)"
                    rows={3}
                    className="w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-orange-300 focus:ring-2 focus:ring-orange-100 outline-none resize-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <span className="text-sm font-medium text-gray-700">Quantity:</span>
                <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                  <button type="button" onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-3 py-1.5 hover:bg-gray-50 text-gray-600 text-sm font-medium">
                    -
                  </button>
                  <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
                  <button type="button" onClick={() => setQuantity(quantity + 1)} className="px-3 py-1.5 hover:bg-gray-50 text-gray-600 text-sm font-medium">
                    +
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className="w-full py-3 bg-orange-600 text-white rounded-xl font-semibold text-sm hover:bg-orange-700 transition-colors disabled:opacity-60">
                {loading ? 'Placing Order...' : `Confirm Order (Tk ${total})`}
              </button>
            </form>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 sm:p-6 sticky top-20">
              <h3 className="text-sm font-bold text-gray-900 mb-4">Order Summary</h3>
              <div className="flex gap-3 mb-4">
                <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                  <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-900 line-clamp-2">{product.name}</h4>
                  <p className="text-xs text-gray-500 mt-0.5">{product.categories?.name}</p>
                </div>
              </div>
              <div className="space-y-2 text-sm border-t border-gray-100 pt-4">
                <div className="flex justify-between text-gray-600"><span>Price</span><span>Tk {product.price}</span></div>
                <div className="flex justify-between text-gray-600"><span>Quantity</span><span>{quantity}</span></div>
                <div className="flex justify-between text-gray-600"><span>Delivery</span><span className="text-emerald-600 font-medium">Free</span></div>
              </div>
              <div className="flex justify-between text-base font-bold text-gray-900 border-t border-gray-100 pt-3 mt-3">
                <span>Total</span>
                <span className="text-orange-600">Tk {total}</span>
              </div>
              <div className="mt-4 bg-orange-50 rounded-lg p-3 text-xs text-orange-700">
                <p className="font-medium mb-1">Cash on Delivery</p>
                <p>Pay when your order arrives at your doorstep.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

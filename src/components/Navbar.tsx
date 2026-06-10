import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Menu, X, Heart, User, Home, Phone } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Product {
  id: string;
  name: string;
  price: number;
  image_url: string;
}

interface Category {
  id: string;
  name: string;
  slug: string;
}

export default function Navbar() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [showSearch, setShowSearch] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showCategories, setShowCategories] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCategories = async () => {
      const { data } = await supabase.from('categories').select('*').order('display_order');
      if (data) setCategories(data);
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSearch(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (searchQuery.trim()) {
        supabase
          .from('products')
          .select('id, name, price, image_url')
          .ilike('name', `%${searchQuery}%`)
          .limit(8)
          .then(({ data }) => setSearchResults(data || []));
      } else {
        setSearchResults([]);
      }
    }, 300);
    return () => clearTimeout(timeout);
  }, [searchQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery)}`);
      setShowSearch(false);
      setSearchQuery('');
      setMobileMenu(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-3 sm:px-4">
        <div className="flex items-center justify-between h-14 sm:h-16">
          <Link to="/" className="flex items-center gap-2">
            <span className="text-xl sm:text-2xl font-bold text-orange-600">Bazarkhata</span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-gray-700 hover:text-orange-600 text-sm font-medium">Home</Link>
            <div className="relative">
              <button
                onClick={() => setShowCategories(!showCategories)}
                className="text-gray-700 hover:text-orange-600 text-sm font-medium flex items-center gap-1"
              >
                Categories
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
              </button>
              {showCategories && (
                <div className="absolute top-full left-0 mt-1 w-56 bg-white rounded-lg shadow-lg border border-gray-100 py-2">
                  {categories.map(cat => (
                    <Link
                      key={cat.id}
                      to={`/category/${cat.slug}`}
                      onClick={() => setShowCategories(false)}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div ref={searchRef} className="relative">
              <form onSubmit={handleSearch} className="flex items-center">
                <div className="flex items-center bg-gray-100 rounded-lg overflow-hidden">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    onFocus={() => setShowSearch(true)}
                    placeholder="Search..."
                    className="hidden sm:block w-40 lg:w-64 px-3 py-2 text-sm bg-transparent outline-none"
                  />
                  <button type="submit" className="p-2 text-gray-600 hover:text-orange-600">
                    <Search className="w-5 h-5" />
                  </button>
                </div>
              </form>
              {showSearch && (searchResults.length > 0 || searchQuery.trim()) && (
                <div className="absolute top-full right-0 mt-2 w-72 sm:w-80 bg-white rounded-lg shadow-lg border border-gray-100 py-2 max-h-96 overflow-auto">
                  {searchResults.map(p => (
                    <Link
                      key={p.id}
                      to={`/product/${p.id}`}
                      onClick={() => { setShowSearch(false); setSearchQuery(''); }}
                      className="flex items-center gap-3 px-3 py-2 hover:bg-gray-50"
                    >
                      <img src={p.image_url} alt={p.name} className="w-10 h-10 rounded object-cover" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-800 truncate">{p.name}</p>
                        <p className="text-xs text-orange-600 font-semibold">Tk {p.price}</p>
                      </div>
                    </Link>
                  ))}
                  {searchResults.length === 0 && searchQuery.trim() && (
                    <p className="px-3 py-2 text-sm text-gray-500">No products found</p>
                  )}
                </div>
              )}
            </div>

            <button className="hidden sm:block p-1.5 text-gray-600 hover:text-orange-600">
              <Heart className="w-5 h-5" />
            </button>
            <button className="hidden sm:block p-1.5 text-gray-600 hover:text-orange-600">
              <User className="w-5 h-5" />
            </button>

            <button
              onClick={() => setMobileMenu(!mobileMenu)}
              className="md:hidden p-1.5 text-gray-600"
            >
              {mobileMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      <div className="sm:hidden px-3 pb-2">
        <form onSubmit={handleSearch} className="flex items-center bg-gray-100 rounded-lg overflow-hidden">
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search products..."
            className="flex-1 px-3 py-2 text-sm bg-transparent outline-none"
          />
          <button type="submit" className="p-2 text-gray-600">
            <Search className="w-5 h-5" />
          </button>
        </form>
      </div>

      {mobileMenu && (
        <div className="md:hidden bg-white border-t border-gray-100">
          <div className="px-4 py-2 space-y-1">
            <Link to="/" onClick={() => setMobileMenu(false)} className="flex items-center gap-3 py-2 text-gray-700">
              <Home className="w-5 h-5" /> Home
            </Link>
            <div className="py-2">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Categories</p>
              {categories.map(cat => (
                <Link
                  key={cat.id}
                  to={`/category/${cat.slug}`}
                  onClick={() => setMobileMenu(false)}
                  className="block py-1.5 text-sm text-gray-600 hover:text-orange-600"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
            <Link to="/" onClick={() => setMobileMenu(false)} className="flex items-center gap-3 py-2 text-gray-700">
              <Phone className="w-5 h-5" /> Contact
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

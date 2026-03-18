import { useCallback, useEffect, useState } from 'react';
import { Search, Filter, ShoppingCart } from 'lucide-react';
import { api } from '../lib/api';
import type { Category, Product } from '../lib/types';
import { useCart } from '../contexts/useCart';
import { formatPrice } from '../lib/formatters';

interface ProductsPageProps {
  onNavigate: (page: string, data?: unknown) => void;
  searchTerm?: string;
}

export default function ProductsPage({ onNavigate, searchTerm: initialSearchTerm = '' }: ProductsPageProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState(initialSearchTerm);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const { addToCart } = useCart();

  useEffect(() => {
    setSearchTerm(initialSearchTerm);
  }, [initialSearchTerm]);

  const loadData = useCallback(async () => {
    setLoading(true);

    try {
      const [productsRes, categoriesRes] = await Promise.all([
        api.getProducts({ category: selectedCategory }),
        api.getCategories(),
      ]);

      setProducts(productsRes);
      setCategories(categoriesRes);
    } catch (error) {
      console.error('Error loading products data:', error);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#F5F7FA] pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-12 animate-fadeIn">
          <h1 className="text-5xl font-black text-gray-900 mb-4 tracking-tight text-gradient">All Products</h1>
          <p className="text-xl text-gray-600 font-light">Explore our medical-grade aesthetic technology</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 mb-12">
          <div className="relative flex-1">
            <Search className="absolute left-6 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-14 pr-6 py-4 rounded-3xl ios-glass shadow-lg focus:ring-2 focus:ring-blue-500 font-light"
            />
          </div>

          <div className="relative">
            <Filter className="absolute left-6 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full lg:w-72 pl-14 pr-10 py-4 rounded-3xl ios-glass shadow-lg focus:ring-2 focus:ring-blue-500 appearance-none cursor-pointer font-medium"
            >
              <option value="">All Categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-96 rounded-3xl backdrop-blur-xl bg-white/50 animate-pulse" />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-xl text-gray-600">No products found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProducts.map((product, index) => (
              <div
                key={product.id}
                className="group rounded-[2.5rem] ios-glass hover-glass overflow-hidden animate-spring"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="aspect-[4/3] overflow-hidden bg-white/50 relative">
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                </div>
                <div className="p-8">
                  <h3 className="font-bold text-xl text-gray-900 mb-2 line-clamp-1 group-hover:text-blue-900 transition-colors">
                    {product.name}
                  </h3>
                  <p className="text-gray-600 mb-6 line-clamp-2 leading-relaxed font-light">
                    {product.description}
                  </p>
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-2xl font-black text-gray-900">
                      {formatPrice(product.price)}
                    </span>
                    <span className="text-xs font-semibold px-3 py-1 rounded-full ios-glass text-blue-900">
                      Stock: {product.stock_quantity}
                    </span>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => onNavigate('product', product.slug)}
                      className="flex-1 px-6 py-4 rounded-[1.25rem] ios-glass text-gray-900 font-bold hover:bg-white transition-all active:scale-95 flex items-center justify-center space-x-2"
                    >
                      <span>Details</span>
                    </button>
                    <button
                      onClick={() => addToCart(product)}
                      className="flex-1 px-6 py-4 rounded-[1.25rem] bg-blue-900 text-white font-bold hover:bg-blue-800 transition-all shadow-xl active:scale-95 flex items-center justify-center space-x-2"
                    >
                      <ShoppingCart className="w-5 h-5" />
                      <span>Add</span>
                    </button>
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

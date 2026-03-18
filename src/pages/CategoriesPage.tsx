import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { api } from '../lib/api';
import { formatPrice } from '../lib/formatters';
import type { Category, Product } from '../lib/types';

interface CategoriesPageProps {
  slug?: string;
  onNavigate: (page: string, data?: unknown) => void;
}

export default function CategoriesPage({ slug, onNavigate }: CategoriesPageProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    if (slug) {
      loadCategoryProducts(slug);
    }
  }, [slug]);

  const loadCategories = async () => {
    try {
      const data = await api.getCategories();
      setCategories(data);
    } catch (error) {
      console.error('Error loading categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCategoryProducts = async (categorySlug: string) => {
    setLoading(true);
    try {
      const category = await api.getCategory(categorySlug);
      if (category) {
        setSelectedCategory(category);
        const productsData = await api.getProducts({ category: category.id });
        setProducts(productsData);
      }
    } catch (error) {
      console.error('Error loading category products:', error);
    } finally {
      setLoading(false);
    }
  };

  if (slug && selectedCategory) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#F5F7FA] via-white to-blue-50 pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <button
            onClick={() => onNavigate('categories')}
            className="flex items-center space-x-2 text-gray-600 hover:text-blue-900 transition-colors mb-8"
          >
            <span>Back to Categories</span>
          </button>

          <div className="mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              {selectedCategory.name}
            </h1>
            <p className="text-lg text-gray-600">{selectedCategory.description}</p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="h-96 rounded-3xl backdrop-blur-xl bg-white/50 animate-pulse"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-xl text-gray-600">No products in this category</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="group rounded-3xl backdrop-blur-xl bg-white/70 border border-white/50 shadow-lg hover:shadow-2xl transition-all overflow-hidden hover:-translate-y-2"
                >
                  <div className="aspect-square overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200">
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-6">
                    <h3 className="font-semibold text-lg text-gray-900 mb-2 line-clamp-2">
                      {product.name}
                    </h3>
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                      {product.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold bg-gradient-to-r from-blue-900 to-cyan-600 bg-clip-text text-transparent">
                        {formatPrice(product.price)}
                      </span>
                      <button
                        onClick={() => onNavigate('product', product.slug)}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-900 to-cyan-600 text-white font-medium hover:shadow-lg transition-all"
                      >
                        View Details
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5F7FA] via-white to-blue-50 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Product Categories</h1>
          <p className="text-lg text-gray-600">
            Browse our professional aesthetic technology by category
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="h-64 rounded-3xl backdrop-blur-xl bg-white/50 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => onNavigate('category', category.slug)}
                className="group relative h-80 rounded-3xl overflow-hidden backdrop-blur-xl bg-white/70 border border-white/50 shadow-lg hover:shadow-2xl transition-all hover:-translate-y-2"
              >
                <div className="absolute inset-0">
                  <img
                    src={category.image_url || ''}
                    alt={category.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-blue-900/90 via-blue-900/50 to-transparent" />
                </div>
                <div className="relative h-full flex flex-col justify-end p-8">
                  <h3 className="text-2xl font-bold text-white mb-3">{category.name}</h3>
                  <p className="text-sm text-blue-100 mb-4">{category.description}</p>
                  <div className="flex items-center text-white font-medium group-hover:translate-x-2 transition-transform">
                    <span>Explore Products</span>
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

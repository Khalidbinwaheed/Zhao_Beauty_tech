import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Plus, Minus, ShoppingCart, Package, Shield, Truck, Phone } from 'lucide-react';
import { api } from '../lib/api';
import type { Product } from '../lib/types';
import { useCart } from '../contexts/useCart';
import { formatPrice } from '../lib/formatters';

interface ProductDetailPageProps {
  slug: string;
  onNavigate: (page: string, data?: unknown) => void;
}

export default function ProductDetailPage({ slug, onNavigate }: ProductDetailPageProps) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();

  const loadProduct = useCallback(async () => {
    try {
      const data = await api.getProduct(slug);
      if (data) {
        setProduct(data);
      }
    } catch (error) {
      console.error('Error loading product:', error);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  const handleAddToCart = () => {
    if (product) {
      addToCart(product, quantity);
      onNavigate('cart');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="animate-pulse">
            <div className="h-96 ios-glass rounded-[2.5rem] mb-8" />
            <div className="h-32 ios-glass rounded-[2.5rem]" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
          <p className="text-xl text-gray-600 font-light">Product not found</p>
          <button
            onClick={() => onNavigate('products')}
            className="mt-6 px-8 py-3 rounded-2xl bg-blue-900 text-white font-bold"
          >
            Back to Products
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F7FA] pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <button
          onClick={() => onNavigate('products')}
          className="flex items-center space-x-2 text-gray-600 hover:text-blue-900 transition-all mb-8 group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="font-medium">Back to Products</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 animate-fadeIn">
          <div>
            <div className="rounded-[3rem] overflow-hidden ios-glass premium-shadow mb-6">
              <div className="aspect-square bg-white/50 relative">
                <img
                  src={product.images[selectedImage]}
                  alt={product.name}
                  className="w-full h-full object-cover animate-scaleIn"
                  key={selectedImage}
                />
              </div>
            </div>
            <div className="grid grid-cols-4 gap-4">
              {product.images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`rounded-2xl overflow-hidden border-2 transition-all p-1 ${
                    selectedImage === index
                      ? 'border-blue-600 bg-blue-50 shadow-lg'
                      : 'border-white/50 bg-white/30 hover:border-blue-300'
                  }`}
                >
                  <img src={image} alt={`${product.name} ${index + 1}`} className="w-full aspect-square object-cover rounded-xl" />
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col">
            <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-6 tracking-tight leading-tight">
              {product.name}
            </h1>
            
            <div className="text-5xl font-black text-blue-900 mb-8 tracking-tighter">
              {formatPrice(product.price)}
            </div>

            <p className="text-xl text-gray-600 mb-10 leading-relaxed font-light">
              {product.description}
            </p>

            <div className="grid grid-cols-3 gap-6 mb-10">
              {[
                { icon: Package, label: 'In Stock', value: product.stock_quantity },
                { icon: Shield, label: 'Warranty', value: product.specifications.warranty || '1 Year' },
                { icon: Truck, label: 'Shipping', value: 'Express' },
              ].map((item, index) => (
                <div
                  key={index}
                  className="p-6 rounded-3xl ios-glass text-center animate-spring"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <item.icon className="w-7 h-7 text-blue-900 mx-auto mb-3" />
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">{item.label}</p>
                  <p className="font-black text-gray-900">{item.value}</p>
                </div>
              ))}
            </div>

            <div className="rounded-3xl ios-glass p-8 mb-10">
              <h3 className="text-lg font-black text-gray-900 mb-6 flex items-center">
                <span className="w-1.5 h-6 bg-blue-900 rounded-full mr-3" />
                Specifications
              </h3>
              <div className="space-y-4">
                {Object.entries(product.specifications).map(([key, value]) => (
                  <div key={key} className="flex justify-between items-center py-3 border-b border-gray-100 last:border-0">
                    <span className="text-gray-500 font-medium capitalize">{key.replace(/_/g, ' ')}</span>
                    <span className="font-bold text-gray-900 border-b-2 border-blue-100">{value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-6 mb-8 mt-auto">
              <div className="flex items-center rounded-2xl ios-glass p-1 h-[64px] w-full sm:w-auto">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="h-full px-5 hover:bg-white/50 transition-all rounded-xl active:scale-90"
                >
                  <Minus className="w-5 h-5 text-gray-700" />
                </button>
                <span className="px-8 font-black text-xl text-gray-900">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock_quantity, quantity + 1))}
                  className="h-full px-5 hover:bg-white/50 transition-all rounded-xl active:scale-90"
                >
                  <Plus className="w-5 h-5 text-gray-700" />
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                className="flex-1 w-full h-[64px] rounded-2xl bg-blue-900 text-white font-black text-lg shadow-2xl hover:bg-blue-800 transition-all active:scale-95 flex items-center justify-center space-x-3"
              >
                <ShoppingCart className="w-6 h-6" />
                <span>Add to Cart</span>
              </button>
            </div>

            <a
              href={`https://wa.me/923119604749?text=${encodeURIComponent(`Hello Zhao Beauty Tech, I would like to order ${quantity}x ${product.name}.`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-[64px] rounded-2xl bg-[#25D366] text-white font-black text-lg shadow-2xl hover:bg-[#20bd5c] transition-all active:scale-95 flex items-center justify-center space-x-3 mb-8"
            >
              <Phone className="w-6 h-6" />
              <span>Order on WhatsApp</span>
            </a>

            <div className="rounded-3xl bg-blue-900 p-6 shadow-xl relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-900 to-blue-700 opacity-90" />
              <div className="relative z-10 flex items-center space-x-4">
                <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <p className="text-sm text-blue-50 leading-snug font-medium">
                  Professional support and training resources included with every medical-grade device purchase.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

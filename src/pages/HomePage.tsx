import { useEffect, useState } from 'react';
import { ArrowRight, Sparkles, Shield, Zap, Award, ShoppingCart, Phone } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import type { Category, Product, Order } from '../lib/types';
import { useCart } from '../contexts/useCart';
import { formatPrice } from '../lib/formatters';

interface HomePageProps {
  onNavigate: (page: string, data?: unknown) => void;
  sectionId?: string;
}

export default function HomePage({ onNavigate, sectionId }: HomePageProps) {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [counts, setCounts] = useState({
    products: 0,
    clinics: 0,
    cities: 0,
    years: 8, // Keep this as a constant or fetch from a config if available
  });
  const { addToCart } = useCart();
  const { isAdmin } = useAuth();

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (sectionId) {
      const el = document.getElementById(sectionId);
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    }
  }, [sectionId]);

  const loadData = async () => {
    try {
      const [products, categories, orders] = await Promise.all([
        api.getProducts({ featured: true, limit: 6 }),
        api.getCategories(),
        isAdmin ? api.getOrders() : Promise.resolve([]),
      ]);

      setFeaturedProducts(products);
      setCategories(categories.slice(0, 5));

      // Calculate dynamic stats
      const baseProductCount = 150; // Total products in catalog
      const baseClinicCount = 45;   // Total clinics served
      const baseCityCount = 12;     // Cities covered
      
      let dynamicCounts = {
        products: baseProductCount + products.length,
        clinics: baseClinicCount,
        cities: baseCityCount,
      };

      if (orders && orders.length > 0) {
        const uniqueClinics = new Set(orders.map((o: Order) => o.customer_name.toLowerCase()));
        const uniqueCities = new Set(
          orders
            .map((o: Order) => o.shipping_address?.city?.toLowerCase())
            .filter(Boolean)
        );
        
        dynamicCounts.clinics += uniqueClinics.size;
        dynamicCounts.cities += uniqueCities.size;
      }

      setCounts(prev => ({
        ...prev,
        ...dynamicCounts
      }));

    } catch (error) {
      console.error('Error loading home data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (product: Product) => {
    addToCart(product);
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA]">
      <section className="relative overflow-hidden pt-20">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/10 via-blue-600/5 to-cyan-500/5" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
          <div className="text-center animate-fadeIn">
            <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold mb-6 tracking-tight">
              <span className="text-gradient">ZHAO BEAUTY TECH</span>
              <br />
              <span className="text-gray-900">Professional Aesthetic Technology Supplier</span>
            </h1>
            <p className="text-lg md:text-2xl text-gray-600 mb-10 max-w-4xl mx-auto font-light leading-relaxed">
              We bring the world's finest aesthetic technology directly to Pakistani clinics and beauty professionals. Sourced from China's top manufacturers, delivered with quality you can trust.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => onNavigate('products')}
                className="group px-10 py-5 rounded-2xl bg-gradient-to-r from-blue-900 via-blue-700 to-blue-600 text-white font-semibold shadow-[0_10px_30px_-10px_rgba(30,58,138,0.5)] hover:shadow-[0_15px_40px_-10px_rgba(30,58,138,0.6)] transition-all hover:scale-105 active:scale-95 flex items-center justify-center space-x-3"
              >
                <span>Explore Products</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={() => {
                  const el = document.getElementById('about');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-10 py-5 rounded-2xl ios-glass text-gray-900 font-semibold hover:bg-white/90 transition-all hover:scale-105 active:scale-95"
              >
                Learn More
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 mb-20 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Products', value: `${counts.products}+` },
            { label: 'Clinics served', value: `${counts.clinics > 0 ? counts.clinics : '200'}+` },
            { label: 'Cities', value: `${counts.cities > 0 ? counts.cities : '15'}+` },
            { label: 'Years Exp', value: `${counts.years}+` }
          ].map((stat, i) => (
            <div key={i} className="ios-glass p-6 rounded-3xl text-center border border-white/50 backdrop-blur-2xl shadow-xl">
              <p className="text-3xl font-black text-blue-900 mb-1">{stat.value}</p>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="about" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 relative">
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-96 h-96 bg-blue-100 rounded-full blur-3xl opacity-50" />
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="relative group">
            <div className="absolute -inset-4 bg-gradient-to-r from-blue-900 to-cyan-500 rounded-[3rem] opacity-20 blur-2xl group-hover:opacity-30 transition-opacity" />
            <div className="relative aspect-[4/5] rounded-[2.5rem] overflow-hidden shadow-2xl">
              <img 
                src="/images/about.png" 
                alt="Clinical Excellence" 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-blue-900/60 to-transparent" />
              <div className="absolute bottom-10 left-10 right-10">
                <div className="ios-glass p-8 rounded-[2rem] border border-white/30 backdrop-blur-xl">
                  <p className="text-white text-lg font-light italic leading-relaxed">
                    "Bridging the gap between global innovation and local excellence in Pakistani aesthetics."
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="animate-fadeIn">
            <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-100 mb-6 font-bold text-blue-900 text-sm">
              <Sparkles className="w-4 h-4" />
              <span>Premium Tech Supplier</span>
            </div>
            <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mb-8 tracking-tight">Our Legacy of Quality</h2>
            <div className="space-y-6 text-lg text-gray-600 font-light leading-relaxed">
              <p>
                At Zhao Beauty Tech, we bridge the gap between advanced aesthetic technology and beauty professionals across Pakistan. Founded with a vision to provide clinics, dermatologists, and beauty experts with access to premium-quality equipment and supplies.
              </p>
              <p>
                By personally sourcing original products from China's top manufacturers, we deliver exceptional quality at competitive prices. From Dr. Pen microneedling devices and Sapphire blades to advanced exosome therapies and BB Glow kits every product is selected with your professional success in mind.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6">
                {[
                  { title: 'Direct Sourcing', desc: 'From China manufacturers', icon: Zap },
                  { title: 'Clinical Standards', desc: 'Professional quality', icon: Shield },
                  { title: 'Tailored Service', desc: 'Clinic-focused approach', icon: Award },
                  { title: '100% Original', desc: 'Authenticity guaranteed', icon: Award }
                ].map((item, i) => (
                  <div key={i} className="flex items-start space-x-3 p-4 rounded-2xl hover:bg-white/50 transition-colors">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                      <item.icon className="w-5 h-5 text-blue-900" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 text-sm">{item.title}</h4>
                      <p className="text-xs text-gray-500">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="contact" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="relative rounded-[3rem] overflow-hidden ios-glass p-12 md:p-20 text-center">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-900/10 to-transparent" />
          <div className="relative z-10">
            <h2 className="text-4xl font-bold text-gray-900 mb-6 tracking-tight">Contact Our Professional Team</h2>
            <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto font-light leading-relaxed">
              Have questions or need a custom quote? Reach out to us directly for professional support and advice.
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
              <a 
                href="https://wa.me/923119604749" 
                target="_blank" 
                rel="noopener noreferrer"
                className="px-10 py-5 rounded-2xl bg-[#25D366] text-white font-bold shadow-xl hover:scale-105 transition-all flex items-center space-x-3"
              >
                <Phone className="w-6 h-6" />
                <span>WhatsApp Us Now</span>
              </a>
              <div className="text-lg font-bold text-gray-900">
                +92 311 9604749
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex justify-between items-end mb-12">
          <div className="animate-fadeIn">
            <h2 className="text-4xl font-bold text-gray-900 mb-4 tracking-tight">Featured Products</h2>
            <p className="text-lg text-gray-600 font-light">Our most popular professional aesthetic devices</p>
          </div>
          <button 
            onClick={() => onNavigate('products')}
            className="hidden sm:flex items-center space-x-2 text-blue-900 font-semibold hover:text-blue-700 transition-colors"
          >
            <span>View All</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-[450px] rounded-[2.5rem] ios-glass animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredProducts.map((product, index) => (
              <div
                key={product.id}
                className="group rounded-[2.5rem] ios-glass hover-glass overflow-hidden animate-spring"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="aspect-[4/3] overflow-hidden bg-white/50 relative">
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  {product.featured && (
                    <div className="absolute top-4 right-4 px-4 py-1.5 rounded-full ios-glass text-xs font-bold text-blue-900 shadow-sm uppercase tracking-wider">
                      Featured
                    </div>
                  )}
                </div>
                <div className="p-8">
                  <h3 className="font-bold text-xl text-gray-900 mb-2 line-clamp-1 group-hover:text-blue-900 transition-colors">
                    {product.name}
                  </h3>
                  <p className="text-gray-600 mb-6 line-clamp-2 leading-relaxed font-light">
                    {product.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-black text-gray-900">
                      {formatPrice(product.price)}
                    </span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => onNavigate('product', product.slug)}
                        className="p-3 rounded-2xl ios-glass text-gray-900 hover:bg-white transition-all active:scale-90"
                        title="View Details"
                      >
                        <ArrowRight className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleAddToCart(product)}
                        className="px-6 py-3 rounded-2xl bg-blue-900 text-white font-bold hover:bg-blue-800 transition-all shadow-lg active:scale-95 flex items-center space-x-2"
                      >
                        <ShoppingCart className="w-4 h-4" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12 animate-fadeIn">
          <h2 className="text-4xl font-bold text-gray-900 mb-4 tracking-tight">Product Categories</h2>
          <p className="text-lg text-gray-600 font-light">Browse by technology type</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {categories.map((category, index) => (
            <button
              key={category.id}
              onClick={() => onNavigate('category', category.slug)}
              className="group relative h-80 rounded-[2.5rem] overflow-hidden ios-glass hover-glass animate-spring"
              style={{ animationDelay: `${index * 150}ms` }}
            >
              <div className="absolute inset-0">
                <img
                  src={category.image_url || ''}
                  alt={category.name}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-blue-900/90 via-blue-900/40 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />
              </div>
              <div className="relative h-full flex flex-col justify-end p-8 text-left">
                <h3 className="text-2xl font-black text-white mb-2 leading-tight">{category.name}</h3>
                <p className="text-blue-100/90 font-light text-sm line-clamp-2">{category.description}</p>
                <div className="mt-4 flex items-center space-x-2 text-white font-semibold text-sm opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all">
                  <span>Explore Now</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="relative rounded-[3rem] overflow-hidden premium-shadow bg-blue-900 p-12 md:p-20 text-center">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-900 via-blue-800 to-blue-700 opacity-90" />
          <div className="relative z-10">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 tracking-tight">
              Ready to Upgrade Your Practice?
            </h2>
            <p className="text-xl text-blue-100/80 mb-10 max-w-2xl mx-auto font-light leading-relaxed">
              Discover our complete range of professional aesthetic technology devices and elevate your patient care.
            </p>
            <button
              onClick={() => onNavigate('products')}
              className="px-12 py-5 rounded-2xl bg-white text-blue-900 font-bold shadow-2xl hover:bg-blue-50 transition-all hover:scale-105 active:scale-95 text-lg"
            >
              Browse Full Catalog
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

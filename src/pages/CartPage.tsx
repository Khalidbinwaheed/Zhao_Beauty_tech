import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Truck } from 'lucide-react';
import { useCart } from '../contexts/useCart';
import { formatPrice } from '../lib/formatters';

interface CartPageProps {
  onNavigate: (page: string) => void;
}

export default function CartPage({ onNavigate }: CartPageProps) {
  const { items, removeFromCart, updateQuantity, total, itemCount } = useCart();

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center py-20 animate-fadeIn">
            <div className="w-32 h-32 rounded-[2.5rem] ios-glass flex items-center justify-center mx-auto mb-8 shadow-xl">
              <ShoppingBag className="w-16 h-16 text-blue-900/30" />
            </div>
            <h2 className="text-4xl font-black text-gray-900 mb-4 tracking-tight">Your cart is empty</h2>
            <p className="text-xl text-gray-600 mb-10 font-light">Add some professional tech to start your practice</p>
            <button
              onClick={() => onNavigate('products')}
              className="px-10 py-5 rounded-2xl bg-blue-900 text-white font-bold shadow-2xl hover:bg-blue-800 transition-all active:scale-95 text-lg"
            >
              Browse Products
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F7FA] pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-12 animate-fadeIn text-center sm:text-left">
          <h1 className="text-5xl font-black text-gray-900 mb-4 tracking-tight text-gradient">Shopping Cart</h1>
          <p className="text-xl text-gray-600 font-light">Manage your professional device selection</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-6 animate-fadeIn">
            {items.map((item, index) => (
              <div
                key={item.product.id}
                className="rounded-[2.5rem] ios-glass p-8 hover-glass animate-spring"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex flex-col sm:flex-row gap-8">
                  <div className="w-full sm:w-40 h-40 rounded-3xl overflow-hidden bg-white/50 relative flex-shrink-0 group">
                    <img
                      src={item.product.images[0]}
                      alt={item.product.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                  </div>

                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="font-black text-2xl text-gray-900 leading-tight group-hover:text-blue-900 transition-colors">
                        {item.product.name}
                      </h3>
                      <button
                        onClick={() => removeFromCart(item.product.id)}
                        className="p-3 rounded-2xl bg-red-50 text-red-600 hover:bg-red-100 transition-all active:scale-90"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                    <p className="text-gray-600 mb-6 line-clamp-2 font-light leading-relaxed">
                      {item.product.description}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center rounded-2xl ios-glass p-1">
                        <button
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                          className="p-2 hover:bg-white/50 transition-all rounded-xl active:scale-90"
                        >
                          <Minus className="w-4 h-4 text-gray-700" />
                        </button>
                        <span className="px-6 font-black text-lg text-gray-900">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          className="p-2 hover:bg-white/50 transition-all rounded-xl active:scale-90"
                        >
                          <Plus className="w-4 h-4 text-gray-700" />
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="text-2xl font-black text-gray-900 tracking-tighter">
                          {formatPrice(item.product.price * item.quantity)}
                        </p>
                        <p className="text-sm font-bold text-blue-900/40">
                          {formatPrice(item.product.price)} each
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-1">
            <div className="rounded-[2.5rem] ios-glass p-10 sticky top-32 shadow-2xl animate-fadeIn" style={{ animationDelay: '300ms' }}>
              <h2 className="text-2xl font-black text-gray-900 mb-8 border-b border-gray-100 pb-4">Order Summary</h2>

              <div className="space-y-6 mb-8">
                <div className="flex justify-between items-center text-lg">
                  <span className="text-gray-500 font-medium">Subtotal ({itemCount} units)</span>
                  <span className="font-black text-gray-900">{formatPrice(total)}</span>
                </div>
                <div className="flex justify-between items-center text-lg">
                  <span className="text-gray-500 font-medium">Shipping</span>
                  <span className="font-black text-green-600 bg-green-50 px-3 py-1 rounded-full text-sm">Free Express</span>
                </div>
                <div className="border-t border-gray-100 pt-6">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xl font-black text-gray-900">Total Amount</span>
                    <span className="text-4xl font-black text-blue-900 tracking-tighter">
                      {formatPrice(total)}
                    </span>
                  </div>
                  <p className="text-xs text-center text-gray-400 font-light mt-2 uppercase tracking-widest">Pricing in Pakistani Rupee (PKR)</p>
                </div>
              </div>

              <button
                onClick={() => onNavigate('checkout')}
                className="w-full h-[72px] rounded-3xl bg-blue-900 text-white font-black text-xl shadow-2xl hover:bg-blue-800 transition-all active:scale-[0.98] flex items-center justify-center space-x-3 group mb-4"
              >
                <span>Checkout</span>
                <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => onNavigate('products')}
                className="w-full h-[64px] rounded-2xl bg-white/50 border border-blue-100 text-gray-900 font-bold hover:bg-white transition-all active:scale-[0.98]"
              >
                Continue Shopping
              </button>

              <div className="mt-10 p-6 rounded-3xl bg-gradient-to-br from-blue-900 to-blue-700 shadow-xl relative overflow-hidden">
                <div className="relative z-10 flex items-center space-x-4">
                  <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                    <Truck className="w-5 h-5 text-white" />
                  </div>
                  <p className="text-sm text-blue-50 font-medium">
                    Complimentary Express Delivery on all premium device orders within Pakistan.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

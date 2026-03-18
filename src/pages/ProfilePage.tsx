import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { User, Package, LogOut, Settings, ChevronRight, Mail, Shield, Clock, CheckCircle, Truck, XCircle, Calendar } from 'lucide-react';
import { api } from '../lib/api';
import { useToast } from '../contexts/useToast';
import { formatPrice } from '../lib/formatters';
import type { ProfileUpdate, Order } from '../lib/types';

interface ProfilePageProps {
  onNavigate: (page: string) => void;
}

export default function ProfilePage({ onNavigate }: ProfilePageProps) {
  const { user, profile, signOut, isAdmin, refreshProfile } = useAuth();
  const { showToast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    full_name: profile?.full_name || '',
    phone: profile?.phone || '',
    avatar_url: profile?.avatar_url || '',
  });
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showOrderDetails, setShowOrderDetails] = useState(false);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await api.getMyOrders();
        setOrders(data);
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setLoadingOrders(false);
      }
    };

    if (user) {
      fetchOrders();
    }
  }, [user]);

  const handleCancelOrder = async (orderId: string) => {
    if (!confirm('Are you sure you want to cancel this order?')) return;
    
    try {
      await api.updateOrderStatus(orderId, 'cancelled');
      showToast('Order cancelled successfully');
      // Refresh orders
      const data = await api.getMyOrders();
      setOrders(data);
    } catch (error) {
      console.error('Error cancelling order:', error);
      showToast('Failed to cancel order', 'error');
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4 text-amber-500" />;
      case 'processing': return <Settings className="w-4 h-4 text-blue-500 animate-spin-slow" />;
      case 'shipped': return <Truck className="w-4 h-4 text-indigo-500" />;
      case 'delivered': return <CheckCircle className="w-4 h-4 text-emerald-500" />;
      case 'cancelled': return <XCircle className="w-4 h-4 text-red-500" />;
      default: return <Clock className="w-4 h-4 text-slate-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-amber-50 text-amber-700 border-amber-100';
      case 'processing': return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'shipped': return 'bg-indigo-50 text-indigo-700 border-indigo-100';
      case 'delivered': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'cancelled': return 'bg-red-50 text-red-700 border-red-100';
      default: return 'bg-slate-50 text-slate-700 border-slate-100';
    }
  };

  const handleSignOut = async () => {
    await signOut();
    onNavigate('home');
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      if (!user) return;

      const update: ProfileUpdate = {
        full_name: formData.full_name,
        phone: formData.phone,
        avatar_url: formData.avatar_url,
      };

      // Use the api utility to update the user profile
      await api.updateMe(update);

      await refreshProfile();
      showToast('Profile updated successfully');
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      showToast('Failed to update profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    onNavigate('login');
    return null;
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] pt-28 pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row gap-8 items-start">
          {/* Left Column: Profile Card */}
          <div className="w-full md:w-1/3 animate-fadeIn">
            <div className="bg-white rounded-[2.5rem] p-8 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.08)] border border-slate-200 sticky top-28">
              <div className="text-center">
                <div className="w-24 h-24 rounded-3xl bg-blue-900 mx-auto mb-6 shadow-xl relative group overflow-hidden">
                  {formData.avatar_url ? (
                    <img 
                      src={formData.avatar_url} 
                      alt="Avatar" 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-10 h-10 text-white m-auto" />
                  )}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                    <label className="cursor-pointer p-8">
                      <Settings className="w-6 h-6 text-white" />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          
                          setLoading(true);
                          try {
                            const { uploadToCloudinary } = await import('../lib/cloudinary');
                            const url = await uploadToCloudinary(file);
                            setFormData(prev => ({ ...prev, avatar_url: url }));
                            
                            // Immediately update in DB for better experience
                            await api.updateMe({ avatar_url: url });
                            
                            await refreshProfile();
                            showToast('Profile picture updated');
                          } catch (err: unknown) {
                            const message = err instanceof Error ? err.message : 'Failed to upload avatar';
                            showToast(message, 'error');
                          } finally {
                            setLoading(false);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
                {isEditing ? (
                  <div className="space-y-6 text-left mb-8 animate-fadeIn">
                    <div className="group">
                      <label className="block text-[10px] font-black text-blue-900/40 uppercase tracking-[0.2em] mb-2 ml-1">Full Name</label>
                      <input
                        type="text"
                        value={formData.full_name}
                        onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                        className="w-full px-5 py-3.5 rounded-2xl bg-slate-50 border border-slate-100 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 focus:outline-none transition-all text-sm font-bold text-slate-900 placeholder:text-slate-300 shadow-inner"
                        placeholder="Your full name"
                      />
                    </div>
                    <div className="group">
                      <label className="block text-[10px] font-black text-blue-900/40 uppercase tracking-[0.2em] mb-2 ml-1">Phone Number</label>
                      <input
                        type="text"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-5 py-3.5 rounded-2xl bg-slate-50 border border-slate-100 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 focus:outline-none transition-all text-sm font-bold text-slate-900 placeholder:text-slate-300 shadow-inner"
                        placeholder="Your phone number"
                      />
                    </div>
                  </div>
                ) : (
                  <>
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight leading-tight mb-2">
                      {profile?.full_name || 'Valued Client'}
                    </h2>
                    <div className="flex items-center justify-center space-x-2 text-slate-500 text-sm font-medium mb-8">
                      <Mail className="w-4 h-4" />
                      <span>{user?.email}</span>
                    </div>
                  </>
                )}

                {!isEditing ? (
                  <button
                    onClick={() => {
                      setFormData({
                      full_name: profile?.full_name || '',
                      phone: profile?.phone || '',
                      avatar_url: profile?.avatar_url || '',
                    });
                    setIsEditing(true);
                    }}
                    className="w-full py-4 rounded-2xl bg-slate-50 text-blue-900 font-bold mb-4 hover:bg-slate-100 transition-all flex items-center justify-center space-x-2 group"
                  >
                    <Settings className="w-4 h-4 group-hover:rotate-90 transition-transform duration-500" />
                    <span>Edit Profile</span>
                  </button>
                ) : (
                  <div className="flex gap-2 mb-4">
                    <button
                      onClick={handleSave}
                      disabled={loading}
                      className="flex-1 py-4 rounded-2xl bg-blue-900 text-white font-black uppercase tracking-widest text-[11px] hover:bg-blue-800 hover:shadow-lg hover:shadow-blue-900/20 transition-all disabled:opacity-50 active:scale-95"
                    >
                      {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button
                      onClick={() => setIsEditing(false)}
                      className="flex-1 py-4 rounded-2xl bg-slate-100 text-slate-600 font-black uppercase tracking-widest text-[11px] hover:bg-slate-200 transition-all active:scale-95"
                    >
                      Cancel
                    </button>
                  </div>
                )}

                {isAdmin && (
                  <button
                    onClick={() => onNavigate('admin')}
                    className="w-full py-4 rounded-2xl bg-blue-50 text-blue-900 font-bold mb-4 hover:bg-blue-100 transition-all flex items-center justify-center space-x-2"
                  >
                    <Shield className="w-4 h-4" />
                    <span>Admin Dashboard</span>
                  </button>
                )}

                <button
                  onClick={handleSignOut}
                  className="w-full py-4 rounded-2xl bg-red-50/50 text-red-500 font-black uppercase tracking-widest text-[11px] hover:bg-red-500 hover:text-white transition-all flex items-center justify-center space-x-2 group shadow-sm hover:shadow-red-500/20 mt-2"
                >
                  <LogOut className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
                  <span>Log Out</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Content */}
          <div className="flex-1 space-y-8 animate-fadeIn" style={{ animationDelay: '200ms' }}>
            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gradient-to-br from-blue-900 to-indigo-900 rounded-[2rem] p-6 shadow-xl border border-blue-800/50 group hover:scale-[1.02] transition-transform">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[10px] font-bold text-blue-200 uppercase tracking-[0.2em]">Account Status</p>
                  <Shield className="w-4 h-4 text-blue-300 opacity-50" />
                </div>
                <p className="text-2xl font-black text-white tracking-tight">{isAdmin ? 'Admin' : 'Member'}</p>
              </div>
              <div className="bg-white rounded-[2rem] p-6 border border-slate-200 shadow-sm group hover:scale-[1.02] transition-transform">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Member Since</p>
                  <Calendar className="w-4 h-4 text-slate-300 opacity-50" />
                </div>
                <p className="text-2xl font-black text-slate-900 tracking-tight">{new Date().getFullYear()}</p>
              </div>
            </div>

            {/* Order History */}
            <div className="bg-white rounded-[2.5rem] p-10 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.08)] border border-slate-200">
              <div className="flex items-center justify-between mb-10">
                <div>
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight mb-1">Recent Activity</h3>
                  <p className="text-sm text-slate-500 font-medium">Manage your clinical tech orders</p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center">
                  <Package className="w-6 h-6 text-blue-900" />
                </div>
              </div>

              <div className="space-y-4">
                {loadingOrders ? (
                  <div className="flex justify-center py-12">
                    <div className="w-8 h-8 border-4 border-blue-900/10 border-t-blue-900 rounded-full animate-spin" />
                  </div>
                ) : orders.length > 0 ? (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <div 
                        key={order.id} 
                        className="p-6 rounded-3xl bg-white border border-slate-100 hover:border-blue-100 hover:shadow-xl transition-all group"
                      >
                        <div className="flex items-center justify-between mb-6">
                          <div className="flex items-center space-x-4">
                            <div className={`p-3 rounded-2xl ${getStatusColor(order.status)} border shadow-sm`}>
                              {getStatusIcon(order.status)}
                            </div>
                            <div>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Status</p>
                              <p className="text-base font-black text-slate-900 capitalize leading-none">{order.status}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-xl font-black text-blue-900 tracking-tighter leading-none mb-1">{formatPrice(order.total_amount)}</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                              {new Date(order.createdAt || order.created_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.1em]">
                            {order.items.length} {order.items.length === 1 ? 'Product' : 'Products'}
                          </p>
                          <div className="flex items-center gap-4">
                            {order.status === 'pending' && (
                              <button 
                                onClick={() => handleCancelOrder(order.id)}
                                className="text-xs font-black text-red-500 hover:text-red-600 transition-colors uppercase tracking-widest px-4 py-2 rounded-xl hover:bg-red-50"
                              >
                                Cancel Order
                              </button>
                            )}
                             <button 
                                onClick={() => {
                                  setSelectedOrder(order);
                                  setShowOrderDetails(true);
                                }}
                                className="px-5 py-2.5 rounded-xl bg-slate-50 text-blue-900 text-xs font-black uppercase tracking-widest hover:bg-blue-900 hover:text-white transition-all flex items-center group/btn"
                              >
                                <span>Details</span>
                                <ChevronRight className="w-3 h-3 ml-1.5 group-hover/btn:translate-x-1 transition-transform" />
                              </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 rounded-2xl bg-slate-50 border border-slate-100 text-center">
                    <p className="text-slate-400 font-medium mb-1 italic">No recent orders found</p>
                    <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Visit the clinic shop to start</p>
                  </div>
                )}

                <button
                  onClick={() => onNavigate('products')}
                  className="w-full py-4 rounded-2xl border-2 border-slate-100 text-slate-900 font-bold hover:bg-blue-900 hover:text-white hover:border-blue-900 transition-all flex items-center justify-center space-x-2 group"
                >
                  <span>Explore Technology</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      {showOrderDetails && selectedOrder && (
        <OrderDetailsModal 
          order={selectedOrder} 
          onClose={() => {
            setShowOrderDetails(false);
            setSelectedOrder(null);
          }} 
        />
      )}
    </div>
  );
}

function OrderDetailsModal({ order, onClose }: { order: Order; onClose: () => void }) {
  const orderItems = order.items || [];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl rounded-3xl backdrop-blur-xl bg-white/90 border border-white/50 shadow-2xl p-8 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Order Receipt</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <XCircle className="w-6 h-6 text-slate-400" />
          </button>
        </div>

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Shipping Information</p>
              <p className="font-bold text-slate-900">{order.customer_name}</p>
              <p className="text-sm text-slate-600">{order.shipping_address.street}</p>
              <p className="text-sm text-slate-600">
                {order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.zip}
              </p>
            </div>
            <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Order Summary</p>
              <p className="text-sm font-medium text-slate-600">ID: <span className="text-slate-900 font-bold">#{order.id.slice(-8).toUpperCase()}</span></p>
              <p className="text-sm font-medium text-slate-600">Date: <span className="text-slate-900 font-bold">{new Date(order.createdAt || order.created_at).toLocaleDateString()}</span></p>
              <p className="text-sm font-medium text-slate-600">Method: <span className="text-slate-900 font-bold uppercase">{order.payment_method}</span></p>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Purchased Items</h3>
            <div className="space-y-2">
              {orderItems.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-4 rounded-2xl bg-white border border-slate-100 shadow-sm">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center">
                      <Package className="w-6 h-6 text-slate-300" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 text-sm">{item.product_name || 'Product'}</p>
                      <p className="text-xs text-slate-500">Qty: {item.quantity} × {formatPrice(item.product_price)}</p>
                    </div>
                  </div>
                  <p className="font-black text-blue-900">{formatPrice(item.product_price * item.quantity)}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-between items-center pt-6 border-t border-slate-100">
            <div>
              <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-lg border ${
                order.status === 'cancelled' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-blue-50 text-blue-900 border-blue-100'
              }`}>
                <div className={`w-1.5 h-1.5 rounded-full ${order.status === 'cancelled' ? 'bg-red-500' : 'bg-blue-600 animate-pulse'}`} />
                <span className="text-[10px] font-black uppercase tracking-widest">{order.status}</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Amount</p>
              <p className="text-3xl font-black text-blue-900 tracking-tighter">{formatPrice(order.total_amount)}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

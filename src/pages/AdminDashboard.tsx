import { useCallback, useEffect, useState } from 'react';
import { Package, ShoppingCart, DollarSign, Plus, Edit, Trash2, Search, Shield, Tag, X, Clock, User as UserIcon } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import type {
  Category,
  CategoryInsert,
  Order,
  OrderItem,
  Product,
  ProductInsert,
  User,
} from '../lib/types';
import { formatPrice } from '../lib/formatters';
import { useToast } from '../contexts/useToast';
import ImageUpload from '../components/ImageUpload';
import MultiImageUpload from '../components/MultiImageUpload';

export default function AdminDashboard() {
  const { isAdmin } = useAuth();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'orders' | 'categories' | 'users'>('dashboard');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    cancelledOrders: 0,
  });
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showOrderDetails, setShowOrderDetails] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const loadData = useCallback(async () => {
    try {
      const [productsData, ordersData, categoriesData, usersData] = await Promise.all([
        api.getProducts(),
        api.getOrders(),
        api.getCategories(),
        api.getUsers(),
      ]);

      setProducts(productsData);
      setStats((prev) => ({ ...prev, totalProducts: productsData.length }));

      setOrders(ordersData);
      setUsers(usersData);
      
      const revenue = ordersData.reduce((sum: number, order: Order) => 
        order.status !== 'cancelled' ? sum + Number(order.total_amount) : sum, 0
      );
      const pending = ordersData.filter((o: Order) => o.status === 'pending').length;
      const cancelled = ordersData.filter((o: Order) => o.status === 'cancelled').length;
      
      setStats({
        totalProducts: productsData.length,
        totalOrders: ordersData.length,
        totalRevenue: revenue,
        pendingOrders: pending,
        cancelledOrders: cancelled,
      });

      setCategories(categoriesData);
    } catch (error) {
      showToast('Failed to load dashboard data', 'error');
      console.error('Data load error:', error);
    }
  }, [isAdmin, showToast]); // Added isAdmin to dependencies for loadData

  useEffect(() => {
    loadData(); // Initial load
    // Add polling for real-time updates
    const interval = setInterval(loadData, 30000); // 30 seconds
    return () => clearInterval(interval); // Cleanup on unmount
  }, [loadData]); // Dependency on loadData to ensure interval uses the latest loadData

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
      await api.deleteProduct(id);
      showToast('Product deleted successfully');
      loadData();
    } catch (error) {
      console.error('Delete error:', error);
      showToast(`Failed to delete product: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error');
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    try {
      await api.updateOrderStatus(orderId, status);
      showToast('Order status updated');
      loadData();
    } catch (error) {
      console.error('Order status update error:', error);
      showToast(`Failed to update order status: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error');
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm('Are you sure you want to delete this category? This might affect products in this category.')) return;

    try {
      await api.deleteCategory(id);
      showToast('Category deleted successfully');
      loadData();
    } catch (error) {
      console.error('Delete error:', error);
      showToast(`Failed to delete category: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error');
    }
  };

  const handleDeleteOrder = async (id: string) => {
    if (!confirm('Are you sure you want to delete this order?')) return;

    try {
      await api.deleteOrder(id);
      showToast('Order deleted successfully');
      loadData();
    } catch (error) {
      console.error('Delete error:', error);
      showToast(`Failed to delete order: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error');
    }
  };

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
          <div className="w-20 h-20 rounded-3xl ios-glass flex items-center justify-center mx-auto mb-6 text-red-500">
            <Shield className="w-10 h-10" />
          </div>
          <p className="text-xl text-gray-600 font-light">Access denied. Admin privileges required.</p>
        </div>
      </div>
    );
  }

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredOrders = orders.filter(
    (order) =>
      order.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customer_email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredUsers = users.filter((u) => 
    u.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#F5F7FA] pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-12 animate-fadeIn">
          <h1 className="text-5xl font-black text-gray-900 mb-4 tracking-tight text-gradient">Admin Dashboard</h1>
          <p className="text-xl text-gray-600 font-light">Comprehensive management system</p>
        </div>

        <div className="flex gap-4 mb-12 overflow-x-auto pb-4 no-scrollbar">
          {['dashboard', 'products', 'categories', 'orders', 'users'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as typeof activeTab)}
              className={`px-8 py-4 rounded-2xl font-black capitalize transition-all active:scale-95 ${
                activeTab === tab
                  ? 'bg-blue-900 text-white shadow-xl'
                  : 'ios-glass text-gray-500 hover:text-gray-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === 'dashboard' && (
          <div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
              {[
                {
                  icon: Package,
                  label: 'Total Products',
                  value: stats.totalProducts,
                  color: 'bg-blue-900',
                },
                {
                  icon: ShoppingCart,
                  label: 'Total Orders',
                  value: stats.totalOrders,
                  color: 'bg-emerald-600',
                },
                {
                  icon: DollarSign,
                  label: 'Total Revenue',
                  value: formatPrice(stats.totalRevenue),
                  color: 'bg-indigo-600',
                },
                {
                  icon: Clock,
                  label: 'Pending Orders',
                  value: stats.pendingOrders,
                  color: 'bg-amber-600',
                },
                {
                  icon: X,
                  label: 'Cancelled Orders',
                  value: stats.cancelledOrders,
                  color: 'bg-red-600',
                },
              ].map((stat, index) => (
                <div
                  key={index}
                  className="rounded-[2.5rem] ios-glass p-8 hover-glass shadow-lg group animate-spring"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div
                    className={`w-14 h-14 rounded-2xl ${stat.color} flex items-center justify-center mb-6 shadow-xl group-hover:scale-110 transition-transform`}
                  >
                    <stat.icon className="w-7 h-7 text-white" />
                  </div>
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">{stat.label}</p>
                  <p className="text-3xl font-black text-gray-900 tracking-tighter">{stat.value}</p>
                </div>
              ))}
            </div>

            <div className="rounded-[2.5rem] ios-glass p-10 shadow-xl overflow-hidden relative">
              <div className="absolute top-0 left-0 w-full h-1.5 bg-blue-900/10" />
              <h2 className="text-2xl font-black text-gray-900 mb-8 flex items-center">
                <span className="w-1.5 h-6 bg-blue-900 rounded-full mr-3" />
                Recent Activity
              </h2>
              <div className="space-y-4">
                {orders.slice(0, 5).map((order) => (
                  <div
                    key={order.id}
                    className="flex justify-between items-center p-6 rounded-2xl bg-white/50 hover:bg-white transition-all border border-transparent hover:border-blue-100 shadow-sm"
                  >
                    <div>
                      <p className="font-black text-gray-900 text-lg leading-tight">{order.customer_name}</p>
                      <p className="text-sm text-gray-500 font-medium">{order.customer_email}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-black text-blue-900 text-xl tracking-tighter">
                        {formatPrice(Number(order.total_amount))}
                      </p>
                      <p className="text-[10px] font-black uppercase tracking-widest text-blue-400">{order.status}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div>
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 rounded-2xl backdrop-blur-xl bg-white/70 border border-white/50 shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                onClick={() => {
                  setEditingProduct(null);
                  setShowProductForm(true);
                }}
                className="px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-900 to-cyan-600 text-white font-medium shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Plus className="w-5 h-5" />
                <span>Add Product</span>
              </button>
            </div>

            {showProductForm && (
              <ProductForm
                product={editingProduct}
                categories={categories}
                onClose={() => {
                  setShowProductForm(false);
                  setEditingProduct(null);
                }}
                onSave={() => {
                  setShowProductForm(false);
                  setEditingProduct(null);
                  loadData();
                }}
              />
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  className="group rounded-[2.5rem] ios-glass hover-glass overflow-hidden animate-spring"
                >
                  <div className="aspect-square overflow-hidden bg-white/50 relative">
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                  </div>
                  <div className="p-8">
                    <h3 className="font-bold text-xl text-gray-900 mb-2 line-clamp-1 group-hover:text-blue-900 transition-colors">
                      {product.name}
                    </h3>
                    <div className="flex justify-between items-center mb-6">
                      <span className="text-2xl font-black text-blue-900 tracking-tighter">
                        {formatPrice(product.price)}
                      </span>
                      <span className="text-xs font-semibold px-3 py-1 rounded-full ios-glass border-blue-100 text-blue-900">
                        Stock: {product.stock_quantity}
                      </span>
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={() => {
                          setEditingProduct(product);
                          setShowProductForm(true);
                        }}
                        className="flex-1 px-4 py-3 rounded-2xl ios-glass text-gray-900 font-bold hover:bg-white transition-all active:scale-95 flex items-center justify-center gap-2"
                      >
                        <Edit className="w-4 h-4" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(product.id)}
                        className="flex-1 px-4 py-3 rounded-2xl bg-red-50 text-red-600 font-bold hover:bg-red-100 transition-all active:scale-95 flex items-center justify-center gap-2"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div>
            <div className="relative mb-6">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search orders..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-2xl backdrop-blur-xl bg-white/70 border border-white/50 shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="space-y-4">
              {filteredOrders.map((order) => (
                <div
                  key={order.id}
                  className={`rounded-2xl backdrop-blur-xl border border-white/50 shadow-lg p-6 hover:shadow-xl transition-all ${
                    order.status === 'cancelled' ? 'bg-red-50/50 grayscale-[0.5]' : 'bg-white/70'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {order.customer_name}
                      </h3>
                      <p className="text-sm text-gray-600">{order.customer_email}</p>
                      <p className="text-sm text-gray-600">{order.customer_phone}</p>
                    </div>
                    <div className="mt-4 md:mt-0 text-right">
                      <p className="text-2xl font-black text-blue-900 tracking-tighter">
                        {formatPrice(Number(order.total_amount))}
                      </p>
                      <p className="text-sm font-bold text-gray-400">
                        {new Date(order.createdAt || order.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      onClick={() => {
                        setSelectedOrder(order);
                        setShowOrderDetails(true);
                      }}
                      className="px-4 py-2 rounded-xl ios-glass text-blue-900 font-bold hover:bg-white transition-all flex items-center justify-center gap-2"
                    >
                      View Details
                    </button>
                    <select
                      value={order.status}
                      onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                      className="flex-1 px-4 py-2 rounded-xl backdrop-blur-xl bg-white/70 border border-white/50 shadow focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="pending">Pending</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                    <button
                      onClick={() => handleDeleteOrder(order.id)}
                      className="px-4 py-2 rounded-xl bg-red-50 text-red-600 font-bold hover:bg-red-100 transition-all flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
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
        )}

        {activeTab === 'categories' && (
          <div>
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search categories..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 rounded-2xl backdrop-blur-xl bg-white/70 border border-white/50 shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                onClick={() => {
                  setEditingCategory(null);
                  setShowCategoryForm(true);
                }}
                className="px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-900 to-cyan-600 text-white font-medium shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Plus className="w-5 h-5" />
                <span>Add Category</span>
              </button>
            </div>

            {showCategoryForm && (
              <CategoryForm
                category={editingCategory}
                onClose={() => {
                  setShowCategoryForm(false);
                  setEditingCategory(null);
                }}
                onSave={() => {
                  setShowCategoryForm(false);
                  setEditingCategory(null);
                  loadData();
                }}
              />
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredCategories.map((category) => (
                <div
                  key={category.id}
                  className="group rounded-[2.5rem] ios-glass hover-glass overflow-hidden animate-spring"
                >
                  <div className="aspect-video overflow-hidden bg-white/50 relative">
                    {category.image_url ? (
                      <img
                        src={category.image_url}
                        alt={category.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gray-100">
                        <Tag className="w-12 h-12 text-gray-300" />
                      </div>
                    )}
                  </div>
                  <div className="p-8">
                    <h3 className="font-bold text-xl text-gray-900 mb-2 line-clamp-1 group-hover:text-blue-900 transition-colors">
                      {category.name}
                    </h3>
                    <p className="text-gray-500 text-sm mb-6 line-clamp-2 min-h-[2.5rem]">
                      {category.description || 'No description provided.'}
                    </p>
                    <div className="flex gap-3">
                      <button
                        onClick={() => {
                          setEditingCategory(category);
                          setShowCategoryForm(true);
                        }}
                        className="flex-1 px-4 py-3 rounded-2xl ios-glass text-gray-900 font-bold hover:bg-white transition-all active:scale-95 flex items-center justify-center gap-2"
                      >
                        <Edit className="w-4 h-4" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => handleDeleteCategory(category.id)}
                        className="flex-1 px-4 py-3 rounded-2xl bg-red-50 text-red-600 font-bold hover:bg-red-100 transition-all active:scale-95 flex items-center justify-center gap-2"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div>
            <div className="relative mb-6">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-2xl backdrop-blur-xl bg-white/70 border border-white/50 shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredUsers.map((u) => (
                <div key={u.id} className="rounded-3xl ios-glass p-6 text-center hover-glass transition-all group">
                  <div className="w-20 h-20 rounded-2xl bg-slate-100 mx-auto mb-4 overflow-hidden shadow-sm border border-white/50">
                    {u.avatar_url ? (
                      <img src={u.avatar_url} alt={u.full_name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-blue-50">
                        <UserIcon className="w-8 h-8 text-blue-900/20" />
                      </div>
                    )}
                  </div>
                  <h3 className="font-bold text-gray-900 mb-1 line-clamp-1">{u.full_name || 'Anonymous User'}</h3>
                  <p className="text-xs text-gray-500 mb-3 truncate">{u.email}</p>
                  <div className="flex items-center justify-center gap-2">
                    {u.is_admin ? (
                      <span className="px-2 py-1 rounded-lg bg-blue-900 text-[10px] font-black uppercase tracking-widest text-white">
                        Admin
                      </span>
                    ) : (
                      <span className="px-2 py-1 rounded-lg bg-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-500">
                        Customer
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface ProductFormProps {
  product: Product | null;
  categories: Category[];
  onClose: () => void;
  onSave: () => void;
}

function ProductForm({ product, categories, onClose, onSave }: ProductFormProps) {
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    name: product?.name || '',
    slug: product?.slug || '',
    description: product?.description || '',
    price: product?.price || 0,
    stock_quantity: product?.stock_quantity || 0,
    category_id: product?.category_id || '',
    images: product?.images || [],
    specifications: product?.specifications ? JSON.stringify(product.specifications) : '{}',
    featured: product?.featured || false,
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const images = formData.images;
      const specifications = JSON.parse(formData.specifications) as Record<string, string>;

      const insertPayload: ProductInsert = {
        name: formData.name,
        slug: formData.slug || formData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        description: formData.description,
        price: Number(formData.price),
        stock_quantity: Number(formData.stock_quantity),
        category_id: formData.category_id || null,
        images,
        specifications,
        featured: formData.featured,
      };

      if (product) {
        await api.updateProduct(product.id, insertPayload);
      } else {
        await api.createProduct(insertPayload);
      }

      onSave();
    } catch (error: unknown) {
      console.error('Error saving product:', error);
      const rawMessage = error instanceof Error ? error.message : '';
      const message = rawMessage.includes('JSON') 
        ? 'Invalid JSON in Specifications' 
        : `Failed to save product: ${rawMessage || 'Database error'}`;
      showToast(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl rounded-3xl backdrop-blur-xl bg-white/90 border border-white/50 shadow-2xl p-8 max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          {product ? 'Edit Product' : 'Add Product'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-white/70 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Slug</label>
            <input
              type="text"
              required
              value={formData.slug}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-white/70 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-white/70 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Price</label>
              <input
                type="number"
                required
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                className="w-full px-4 py-3 rounded-xl bg-white/70 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Stock</label>
              <input
                type="number"
                required
                value={formData.stock_quantity}
                onChange={(e) =>
                  setFormData({ ...formData, stock_quantity: Number(e.target.value) })
                }
                className="w-full px-4 py-3 rounded-xl bg-white/70 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
            <select
              value={formData.category_id}
              onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-white/70 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <MultiImageUpload
              value={formData.images}
              onChange={(urls) => setFormData({ ...formData, images: urls })}
              label="Product Images"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Specifications (JSON)
            </label>
            <textarea
              rows={3}
              value={formData.specifications}
              onChange={(e) => setFormData({ ...formData, specifications: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-white/70 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
            />
          </div>

          <div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.featured}
                onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                className="w-5 h-5 text-blue-600 rounded"
              />
              <span className="text-sm font-medium text-gray-700">Featured Product</span>
            </label>
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-900 to-cyan-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Product'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 rounded-xl bg-white/70 border border-gray-200 text-gray-900 font-medium hover:shadow-lg transition-all"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface CategoryFormProps {
  category: Category | null;
  onClose: () => void;
  onSave: () => void;
}

function CategoryForm({ category, onClose, onSave }: CategoryFormProps) {
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    name: category?.name || '',
    slug: category?.slug || '',
    description: category?.description || '',
    image_url: category?.image_url || '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const insertPayload: CategoryInsert = {
        name: formData.name,
        slug: formData.slug || formData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        description: formData.description,
        image_url: formData.image_url,
      };

      if (category) {
        await api.updateCategory(category.id, insertPayload);
      } else {
        await api.createCategory(insertPayload);
      }

      onSave();
    } catch (error: unknown) {
      console.error('Error saving category:', error);
      showToast(`Failed to save category: ${error instanceof Error ? error.message : 'Database error'}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-3xl backdrop-blur-xl bg-white/90 border border-white/50 shadow-2xl p-8 overflow-y-auto max-h-[90vh]">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          {category ? 'Edit Category' : 'Add Category'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-white/70 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Slug (Optional)</label>
            <input
              type="text"
              placeholder="Leave empty to auto-generate"
              value={formData.slug}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-white/70 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-white/70 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <ImageUpload
              value={formData.image_url}
              onChange={(url) => setFormData({ ...formData, image_url: url })}
              label="Category Image"
              aspectRatio="video"
            />
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-900 to-cyan-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Category'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 rounded-xl bg-white/70 border border-gray-200 text-gray-900 font-medium hover:shadow-lg transition-all"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function OrderDetailsModal({ order, onClose }: { order: Order; onClose: () => void }) {
  const orderItems = order.items || [];
  const loading = false; // Data is already in the order object in MongoDB

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl rounded-3xl backdrop-blur-xl bg-white/90 border border-white/50 shadow-2xl p-8 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Order Details</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="ios-glass p-4 rounded-2xl">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Customer</p>
              <p className="font-bold text-gray-900">{order.customer_name}</p>
              <p className="text-sm text-gray-600">{order.customer_email}</p>
              <p className="text-sm text-gray-600">{order.customer_phone}</p>
            </div>
            <div className="ios-glass p-4 rounded-2xl">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Shipping Address</p>
              <p className="text-sm text-gray-900">{order.shipping_address.street}</p>
              <p className="text-sm text-gray-900">
                {order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.zip}
              </p>
              <p className="text-sm text-cyan-600 font-bold uppercase">{order.shipping_address.country}</p>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-gray-900 mb-4">Items</h3>
            <div className="space-y-3">
              {loading ? (
                <div className="h-20 animate-pulse bg-gray-100 rounded-2xl"></div>
              ) : (
                orderItems.map((item: OrderItem, index: number) => (
                  <div key={index} className="flex items-center justify-between p-4 rounded-2xl bg-white/50 border border-gray-100">
                    <div className="flex items-center gap-4">
                      <div>
                        <p className="font-bold text-gray-900">{item.product_name || 'Product'}</p>
                        <p className="text-sm text-gray-500">Qty: {item.quantity} x {formatPrice(Number(item.product_price))}</p>
                      </div>
                    </div>
                    <p className="font-black text-blue-900">{formatPrice(Number(item.product_price) * item.quantity)}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="flex justify-between items-center pt-6 border-t border-gray-100">
            <div>
              <p className="text-sm font-medium text-gray-500">Status: <span className="capitalize text-blue-900 font-bold">{order.status}</span></p>
              <p className="text-sm font-medium text-gray-500">Payment: <span className="font-bold">{order.payment_method}</span></p>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-gray-500">Total Amount</p>
              <p className="text-3xl font-black text-blue-900">{formatPrice(Number(order.total_amount))}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

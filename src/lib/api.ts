import type { 
  CategoryInsert, 
  ProductInsert, 
  OrderInsert, 
  UserUpdate,
  User,
  Order,
  Category,
  Product
} from './types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

class Api {
  private token: string | null = localStorage.getItem('token');

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  }

  private async request<T = any>(path: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_URL}${path}`;
    const headers = {
      'Content-Type': 'application/json',
      ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}),
      ...(options.headers || {}),
    };

    const response = await fetch(url, { ...options, headers });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong');
    }

    return data as T;
  }

  // Auth
  login(credentials: Record<string, string>) {
    return this.request<{ user: User; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  loginWithGoogle(token: string) {
    return this.request<{ user: User; token: string }>('/auth/google', {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
  }

  register(userData: Record<string, any>) {
    return this.request<{ user: User; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  getMe() {
    return this.request<User>('/auth/me');
  }

  updateMe(userData: UserUpdate) {
    return this.request('/auth/me', {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  }

  getUsers() {
    return this.request<User[]>('/auth');
  }

  // Products
  getProducts(params: Record<string, string | number | boolean | null> = {}) {
    // Filter out null values and convert numbers to strings
    const cleanParams: Record<string, string> = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null) {
        cleanParams[key] = String(value);
      }
    });
    const queryString = new URLSearchParams(cleanParams).toString();
    return this.request(`/products?${queryString}`);
  }

  getProduct(slug: string) {
    return this.request<Product>(`/products/${slug}`);
  }

  createProduct(productData: ProductInsert) {
    return this.request('/products', {
      method: 'POST',
      body: JSON.stringify(productData),
    });
  }

  updateProduct(id: string, productData: Partial<ProductInsert>) {
    return this.request(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(productData),
    });
  }

  deleteProduct(id: string) {
    return this.request(`/products/${id}`, {
      method: 'DELETE',
    });
  }

  // Categories
  getCategories() {
    return this.request<Category[]>('/categories');
  }

  getCategory(slug: string) {
    return this.request<Category>(`/categories/${slug}`);
  }

  createCategory(categoryData: CategoryInsert) {
    return this.request('/categories', {
      method: 'POST',
      body: JSON.stringify(categoryData),
    });
  }

  updateCategory(id: string, categoryData: Partial<CategoryInsert>) {
    return this.request(`/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(categoryData),
    });
  }

  deleteCategory(id: string) {
    return this.request(`/categories/${id}`, {
      method: 'DELETE',
    });
  }

  // Orders
  getOrders() {
    return this.request<Order[]>('/orders');
  }

  getMyOrders() {
    return this.request<Order[]>('/orders/myorders');
  }

  createOrder(orderData: OrderInsert) {
    return this.request('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  }

  updateOrderStatus(orderId: string, status: string) {
    return this.request(`/orders/${orderId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  deleteOrder(orderId: string) {
    return this.request(`/orders/${orderId}`, {
      method: 'DELETE',
    });
  }
}

export const api = new Api();
export default api;

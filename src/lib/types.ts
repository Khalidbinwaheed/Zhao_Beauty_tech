export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image_url?: string;
  created_at?: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  stock_quantity: number;
  category_id: string | null;
  images: string[];
  specifications: Record<string, string>;
  featured: boolean;
  createdAt?: string;
  updatedAt?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Profile extends User {
  created_at?: string;
  updated_at?: string;
}

export interface OrderItem {
  product_id: string;
  product_name: string;
  product_price: number;
  quantity: number;
}

export interface Order {
  id: string;
  user_id: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: {
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  total_amount: number;
  payment_method: 'cod' | 'card' | 'easypaisa' | 'jazzcash';
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: string;
  email: string;
  full_name?: string;
  phone?: string;
  is_admin: boolean;
  avatar_url?: string;
}

export interface CategoryInsert extends Omit<Category, 'id' | 'created_at'> {}
export interface CategoryUpdate extends Partial<CategoryInsert> {}

export interface ProductInsert extends Omit<Product, 'id' | 'created_at' | 'updated_at'> {}
export interface ProductUpdate extends Partial<ProductInsert> {}

export interface ProfileUpdate extends UserUpdate {}

export interface UserUpdate {
  full_name?: string;
  phone?: string;
  avatar_url?: string;
}

export interface OrderInsert extends Omit<Order, 'id' | 'created_at' | 'updated_at'> {}

export interface CartItem {
  product: Product;
  quantity: number;
}

// For backward compatibility if needed, but we should aim to use the simpler interfaces above
export interface Database {
  public: {
    Tables: {
      categories: { Row: Category; Insert: CategoryInsert; Update: CategoryUpdate };
      products: { Row: Product; Insert: ProductInsert; Update: ProductUpdate };
      profiles: { Row: Profile; Insert: Profile; Update: ProfileUpdate };
      orders: { Row: Order; Insert: OrderInsert; Update: Partial<Order> };
    };
  };
}

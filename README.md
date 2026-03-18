# Zhao Beauty Tech E-Commerce Platform

A modern, production-ready e-commerce website for Zhao Beauty Tech, a professional aesthetic and skincare technology supplier.

## Features

### Customer Features
- **Modern Homepage**: Hero section with gradient backgrounds, featured products, and category browsing
- **Product Catalog**: Browse all products with search and category filtering
- **Product Details**: Detailed product pages with image galleries, specifications, and inventory tracking
- **Shopping Cart**: Persistent cart with local storage, quantity management, and real-time total calculation
- **Checkout System**: Complete checkout flow with shipping information and multiple payment methods
- **User Authentication**: Register and login functionality with secure JWT authentication
- **Order Tracking**: View order history and track order status

### Admin Features
- **Admin Dashboard**: Analytics overview with sales, orders, and inventory metrics
- **Product Management**: Full CRUD operations for products with image upload and specifications
- **Order Management**: View and update order status (pending, processing, shipped, delivered, cancelled)
- **Inventory Tracking**: Real-time stock quantity management

### Design Features
- **Glassmorphism UI**: Modern glass-style components with backdrop blur effects
- **iOS-Inspired Design**: Clean, minimal layout with rounded corners and soft shadows
- **Responsive Design**: Fully responsive for mobile, tablet, and desktop
- **Smooth Animations**: Micro-interactions and smooth transitions throughout
- **Blue Gradient Theme**: Professional color scheme with Deep Blue (#1E3A8A) to Cyan (#7FD3F7)

## Technology Stack

### Frontend
- React 18
- TypeScript
- Tailwind CSS
- Lucide React (icons)
- Vite (build tool)

### Backend
- Supabase (PostgreSQL database)
- Supabase Auth (authentication)
- Row Level Security (RLS) policies

## Database Schema

### Tables
- **categories**: Product categories with descriptions and images
- **products**: Product listings with images, prices, specifications, and stock
- **profiles**: User profiles with admin role management
- **orders**: Customer orders with shipping and payment information
- **order_items**: Line items for each order
- **cart**: Shopping cart items (with local storage fallback)

## Getting Started

### Prerequisites
- Node.js 18+ installed
- Supabase account (database is pre-configured)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:

See `ENV_SETUP.md` for the exact required variables and an example `.env`.

3. Start the development server:
```bash
npm run dev
```

4. Build for production:
```bash
npm run build
```

## Usage

### Customer Flow
1. Browse products on the homepage or products page
2. Add items to cart
3. Proceed to checkout
4. Complete order with shipping and payment information
5. Track orders in "My Orders" section

### Admin Flow
1. Create an admin account (set `is_admin = true` in profiles table)
2. Access admin dashboard from user menu
3. Manage products: add, edit, or delete products
4. Manage orders: view and update order status
5. Monitor sales and inventory metrics

## Sample Data

The database comes pre-populated with:
- 5 product categories (Microneedling Devices, LED Therapy, etc.)
- 8 sample products with professional descriptions and specifications
- All products include multiple images and detailed specifications

## Security

- Row Level Security (RLS) enabled on all tables
- Admin-only access for product and category management
- User-specific access for orders and cart
- Public read access for products and categories
- Secure authentication with Supabase Auth

## Payment Methods

The platform supports:
- Cash on Delivery (COD)
- Bank Transfer

Stripe integration is optional and can be added later.

## Deployment

The project is ready for deployment on:
- Vercel
- Netlify
- Any static hosting service

Build command: `npm run build`
Output directory: `dist`

## Design Guidelines

### Color Palette
- Primary: Deep Blue (#1E3A8A)
- Secondary: Blue (#3B82F6)
- Accent: Cyan (#7FD3F7)
- Background: Soft White (#F5F7FA)

### Typography
- System fonts: -apple-system, BlinkMacSystemFont, Segoe UI
- Clean, readable with proper contrast ratios

### Components
- Rounded corners (xl, 2xl, 3xl)
- Soft shadows
- Glassmorphism effects
- Smooth transitions (200-300ms)

## Project Structure

```
src/
├── components/          # Reusable components
│   ├── Navbar.tsx       # Navigation bar
│   └── Footer.tsx       # Footer component
├── contexts/            # React contexts
│   ├── AuthContext.tsx  # Authentication state
│   └── CartContext.tsx  # Shopping cart state
├── lib/                 # Utilities
│   ├── supabase.ts      # Supabase client
│   └── types.ts         # TypeScript types
├── pages/               # Page components
│   ├── HomePage.tsx
│   ├── ProductsPage.tsx
│   ├── ProductDetailPage.tsx
│   ├── CategoriesPage.tsx
│   ├── CartPage.tsx
│   ├── CheckoutPage.tsx
│   ├── AuthPage.tsx
│   ├── OrdersPage.tsx
│   └── AdminDashboard.tsx
├── App.tsx              # Main app component
├── main.tsx             # Entry point
└── index.css            # Global styles
```

## Support

For any issues or questions, please contact:
- Email: info@zhaobeauty.com
- Phone: +1 (555) 123-4567

## License

Copyright 2024 Zhao Beauty Tech. All rights reserved.

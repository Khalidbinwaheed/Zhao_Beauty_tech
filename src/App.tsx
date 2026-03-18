import { useState, lazy, Suspense } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { ToastProvider } from './contexts/ToastContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Lazy load pages
const HomePage = lazy(() => import('./pages/HomePage'));
const ProductsPage = lazy(() => import('./pages/ProductsPage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const CategoriesPage = lazy(() => import('./pages/CategoriesPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const AuthPage = lazy(() => import('./pages/AuthPage'));
const OrdersPage = lazy(() => import('./pages/OrdersPage'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));

type Page =
  | 'home'
  | 'products'
  | 'product'
  | 'categories'
  | 'category'
  | 'cart'
  | 'checkout'
  | 'login'
  | 'orders'
  | 'admin'
  | 'about'
  | 'contact'
  | 'profile';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [pageData, setPageData] = useState<string>('');

  const isPage = (value: string): value is Page => {
    return (
      value === 'home' ||
      value === 'products' ||
      value === 'product' ||
      value === 'categories' ||
      value === 'category' ||
      value === 'cart' ||
      value === 'checkout' ||
      value === 'login' ||
      value === 'orders' ||
      value === 'admin' ||
      value === 'about' ||
      value === 'contact' ||
      value === 'profile'
    );
  };

  const navigate = (page: string, data?: unknown) => {
    setCurrentPage(isPage(page) ? page : 'home');
    setPageData(typeof data === 'string' ? data : '');
    window.scrollTo(0, 0);
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage onNavigate={navigate} sectionId={pageData} />;
      case 'about':
        return <HomePage onNavigate={navigate} sectionId="about" />;
      case 'contact':
        return <HomePage onNavigate={navigate} sectionId="contact" />;
      case 'products':
        return <ProductsPage searchTerm={pageData} onNavigate={navigate} />;
      case 'product':
        return <ProductDetailPage slug={pageData} onNavigate={navigate} />;
      case 'categories':
        return <CategoriesPage onNavigate={navigate} />;
      case 'category':
        return <CategoriesPage slug={pageData} onNavigate={navigate} />;
      case 'cart':
        return <CartPage onNavigate={navigate} />;
      case 'checkout':
        return <CheckoutPage onNavigate={navigate} />;
      case 'login':
        return <AuthPage initialMode={pageData === 'signup' ? 'signup' : 'login'} onNavigate={navigate} />;
      case 'orders':
        return <OrdersPage />;
      case 'admin':
        return <AdminDashboard />;
      case 'profile':
        return <ProfilePage onNavigate={navigate} />;
      default:
        return <HomePage onNavigate={navigate} />;
    }
  };

  const showNavAndFooter = currentPage !== 'login';

  return (
    <ToastProvider>
      <AuthProvider>
        <CartProvider>
          <div className="min-h-screen">
            {showNavAndFooter && (
              <Navbar onNavigate={navigate} currentPage={currentPage} />
            )}
            <main>
              <Suspense fallback={
                <div className="min-h-[60vh] flex items-center justify-center">
                  <div className="w-12 h-12 border-4 border-blue-900 border-t-transparent rounded-full animate-spin" />
                </div>
              }>
                {renderPage()}
              </Suspense>
            </main>
            {showNavAndFooter && <Footer onNavigate={navigate} />}
          </div>
        </CartProvider>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;

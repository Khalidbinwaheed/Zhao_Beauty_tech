import { Menu, X, ShoppingCart, User, LayoutDashboard, Search } from 'lucide-react';
import { useAuth } from '../contexts/useAuth';
import { useCart } from '../contexts/useCart';
import { useState, useEffect } from 'react';

interface NavbarProps {
  onNavigate: (page: string, data?: unknown) => void;
  currentPage: string;
}

export default function Navbar({ onNavigate, currentPage }: NavbarProps) {
  const { user, isAdmin } = useAuth();
  const { itemCount } = useCart();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchVisible, setIsSearchVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Products', id: 'products' },
    { name: 'Categories', id: 'categories' },
    { name: 'About', id: 'about' },
    { name: 'Contact', id: 'contact' },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onNavigate('products', searchQuery.trim());
      setIsSearchVisible(false);
      setSearchQuery('');
    }
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${isScrolled ? 'py-4' : 'py-6'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={`ios-glass rounded-[2rem] px-6 py-2 flex items-center justify-between transition-all duration-500 ${isScrolled ? 'shadow-xl' : 'shadow-sm'}`}>
          <div className="flex items-center flex-shrink-0">
            <button
              onClick={() => onNavigate('home')}
              className="flex items-center group relative"
            >
              <div className="relative p-1.5 rounded-2xl bg-white/50 border border-white/80 shadow-sm group-hover:shadow-md transition-all duration-300 brand-glow">
                <img 
                  src="/images/logo.png" 
                  alt="Zhao Beauty Tech" 
                  className="h-8 sm:h-10 w-auto group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <span className="ml-3 sm:ml-4 text-lg sm:text-xl font-black tracking-tight text-gradient hidden sm:block">
                ZHAO BEAUTY TECH
              </span>
            </button>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => onNavigate(link.id)}
                className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all hover:bg-white/50 ${
                  currentPage === link.id ? 'text-blue-900 bg-white/70 shadow-sm' : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                {link.name}
              </button>
            ))}
          </div>

          <div className="hidden md:flex items-center space-x-3">
            <div className={`relative transition-all duration-300 ${isSearchVisible ? 'w-64 opacity-100' : 'w-0 opacity-0 pointer-events-none'}`}>
              <form onSubmit={handleSearch}>
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-4 pr-10 py-2 rounded-xl ios-glass border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-900">
                  <Search className="w-4 h-4" />
                </button>
              </form>
            </div>

            <button 
              onClick={() => setIsSearchVisible(!isSearchVisible)}
              className={`p-2.5 rounded-xl transition-all ${isSearchVisible ? 'bg-blue-50 text-blue-900' : 'hover:bg-white/50 text-gray-500 hover:text-blue-900'}`}
            >
              <X className={`w-5 h-5 ${isSearchVisible ? 'block' : 'hidden'}`} />
              <Search className={`w-5 h-5 ${isSearchVisible ? 'hidden' : 'block'}`} />
            </button>
            
            <button
              onClick={() => onNavigate('cart')}
              className={`p-2.5 rounded-xl transition-all relative group ${
                currentPage === 'cart' ? 'bg-blue-900 text-white shadow-lg' : 'hover:bg-white/50 text-gray-500'
              }`}
            >
              <ShoppingCart className="w-5 h-5 group-hover:scale-110 transition-transform" />
              {itemCount > 0 && (
                <span className={`absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black border-2 border-white ${
                  currentPage === 'cart' ? 'bg-white text-blue-900' : 'bg-blue-900 text-white'
                }`}>
                  {itemCount}
                </span>
              )}
            </button>

            {user ? (
              <div className="flex items-center space-x-2 pl-2 border-l border-gray-100">
                {isAdmin && (
                  <button
                    onClick={() => onNavigate('admin')}
                    className="p-2.5 rounded-xl bg-blue-50 text-blue-900 hover:bg-blue-100 transition-all flex items-center space-x-2"
                    title="Admin Dashboard"
                  >
                    <LayoutDashboard className="w-5 h-5" />
                  </button>
                )}
                <button
                  onClick={() => onNavigate('profile')}
                  className="h-10 w-10 rounded-xl ios-glass premium-shadow overflow-hidden flex items-center justify-center bg-white/50 group cursor-pointer relative"
                  title="My Profile"
                >
                   <User className="w-5 h-5 text-gray-600 group-hover:scale-110 transition-transform" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => onNavigate('login', 'signup')}
                className="px-10 py-3.5 rounded-xl bg-blue-900 text-white text-sm font-black shadow-[0_10px_25px_-5px_rgba(30,58,138,0.5)] hover:shadow-[0_15px_30px_-5px_rgba(30,58,138,0.6)] hover:bg-blue-800 transition-all active:scale-95"
              >
                Sign Up
              </button>
            )}
          </div>

          {/* Mobile Actions */}
          <div className="md:hidden flex items-center space-x-1.5 sm:space-x-2">
            <button
              onClick={() => onNavigate('cart')}
              className="p-2 sm:p-2.5 rounded-xl ios-glass relative"
            >
              <ShoppingCart className="w-5 h-5 text-gray-900" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-blue-900 text-white rounded-full flex items-center justify-center text-[10px] font-black border-2 border-white">
                  {itemCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 sm:p-2.5 rounded-xl ios-glass"
            >
              {isMenuOpen ? <X className="w-6 h-6 text-gray-900" /> : <Menu className="w-6 h-6 text-gray-900" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden absolute top-24 left-4 right-4 animate-fadeIn">
          <div className="ios-glass rounded-[2.5rem] p-6 shadow-2xl border border-white/50">
            <div className="mb-6">
              <form onSubmit={handleSearch} className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 rounded-2xl bg-white/50 border border-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                />
              </form>
            </div>
            <div className="space-y-2 mb-6">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => {
                    onNavigate(link.id);
                    setIsMenuOpen(false);
                  }}
                  className={`w-full px-6 py-4 rounded-2xl text-left font-bold transition-all ${
                    currentPage === link.id ? 'bg-blue-900 text-white shadow-xl' : 'text-gray-900 hover:bg-white/50'
                  }`}
                >
                  {link.name}
                </button>
              ))}
            </div>
            
            <div className="pt-6 border-t border-gray-100">
              {user ? (
                <div className="space-y-4">
                  {isAdmin && (
                    <button
                      onClick={() => {
                        onNavigate('admin');
                        setIsMenuOpen(false);
                      }}
                      className="w-full h-14 rounded-2xl bg-blue-50 text-blue-900 font-bold flex items-center px-6"
                    >
                      <LayoutDashboard className="w-5 h-5 mr-3" />
                      Admin Dashboard
                    </button>
                  )}
                  <div className="flex items-center px-6 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center mr-3">
                      <User className="w-5 h-5 text-gray-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-black text-gray-900 truncate">{user.email}</p>
                      <p className="text-xs text-gray-400">Professional Member</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      onNavigate('profile');
                      setIsMenuOpen(false);
                    }}
                    className="w-full h-14 rounded-2xl bg-slate-50 text-slate-900 font-bold flex items-center px-6"
                  >
                    <User className="w-5 h-5 mr-3" />
                    My Profile
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    onNavigate('login', 'signup');
                    setIsMenuOpen(false);
                  }}
                  className="w-full h-14 rounded-2xl bg-blue-900 text-white font-black shadow-xl"
                >
                  Sign Up
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}

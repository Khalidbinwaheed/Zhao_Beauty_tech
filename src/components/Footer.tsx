import { Mail, Phone, MapPin } from 'lucide-react';

interface FooterProps {
  onNavigate?: (page: string, data?: unknown) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  const handleLinkClick = (e: React.MouseEvent, page: string) => {
    e.preventDefault();
    if (onNavigate) {
      onNavigate(page);
    }
  };

  return (
    <footer className="backdrop-blur-xl bg-white/70 border-t border-white/20 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center mb-6 group">
              <div className="p-2 rounded-2xl bg-white/40 border border-white/60 shadow-sm brand-glow transition-all duration-300 mr-4">
                <img 
                  src="/images/logo.png" 
                  alt="Zhao Beauty Tech" 
                  className="h-10 sm:h-14 w-auto grayscale-0 group-hover:grayscale-0 transition-all duration-500"
                />
              </div>
              <div>
                <h3 className="text-xl font-black text-gradient tracking-tight">
                  Zhao Beauty Tech
                </h3>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-0.5">
                  Aesthetic Technology
                </p>
              </div>
            </div>
            <p className="text-sm text-gray-600 max-w-md">
              Zhao beauty tech bridges the gap. ZHAO BEAUTY TECH delivers professional-grade skincare technology to your home. Achieve real results. Trusted by professionals.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <button 
                  onClick={(e) => handleLinkClick(e, 'about')}
                  className="text-sm text-gray-600 hover:text-blue-900 transition-colors"
                >
                  About Us
                </button>
              </li>
              <li>
                <button 
                  onClick={(e) => handleLinkClick(e, 'products')}
                  className="text-sm text-gray-600 hover:text-blue-900 transition-colors"
                >
                  Products
                </button>
              </li>
              <li>
                <button 
                  onClick={(e) => handleLinkClick(e, 'categories')}
                  className="text-sm text-gray-600 hover:text-blue-900 transition-colors"
                >
                  Categories
                </button>
              </li>
              <li>
                <button 
                  onClick={(e) => handleLinkClick(e, 'contact')}
                  className="text-sm text-gray-600 hover:text-blue-900 transition-colors"
                >
                  Contact
                </button>
              </li>
            </ul>
            <div className="mt-6">
              <h4 className="font-semibold text-gray-900 mb-4">Follow Us</h4>
              <div className="flex flex-col space-y-3">
                <a 
                  href="https://www.tiktok.com/@zhao.beauty.tech" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 text-sm text-gray-600 hover:text-blue-900 transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.03 1.4-.54 2.79-1.54 3.73-1.17 1.12-2.9 1.61-4.49 1.59-1.59-.02-3.11-.77-4.08-2.03-1.14-1.47-1.31-3.64-.4-5.26.69-1.25 1.93-2.13 3.32-2.38.1-.02.21-.02.31-.04v4.02c-.31.02-.63.08-.91.2-.68.27-1.15.91-1.33 1.61-.25 1.05.12 2.22 1.05 2.83.69.45 1.56.55 2.34.33.64-.17 1.18-.63 1.48-1.21.24-.46.3-1 .28-1.51V.02z"/>
                  </svg>
                  <span>TikTok</span>
                </a>
                <a 
                  href="https://www.instagram.com/zhaobeauty.tech" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 text-sm text-gray-600 hover:text-blue-900 transition-colors"
                >
                  <div className="w-4 h-4 flex items-center justify-center">
                    <svg viewBox="0 0 24 24" className="w-full h-full fill-none stroke-current stroke-2">
                      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                    </svg>
                  </div>
                  <span>Instagram</span>
                </a>
                <a 
                  href="https://www.facebook.com/share/17VQ3dr636/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 text-sm text-gray-600 hover:text-blue-900 transition-colors"
                >
                  <div className="w-4 h-4 flex items-center justify-center">
                    <svg viewBox="0 0 24 24" className="w-full h-full fill-current">
                      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
                    </svg>
                  </div>
                  <span>Facebook</span>
                </a>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-4">Contact Info</h4>
            <ul className="space-y-3">
              <li className="flex items-start space-x-2">
                <Mail className="w-4 h-4 text-blue-900 mt-1 flex-shrink-0" />
                <span className="text-sm text-gray-600">zhaobeautytech@gmail.com</span>
              </li>
              <li className="flex items-start space-x-2">
                <Phone className="w-4 h-4 text-blue-900 mt-1 flex-shrink-0" />
                <a href="https://wa.me/923119604749" target="_blank" rel="noopener noreferrer" className="text-sm text-gray-600 hover:text-blue-900 transition-colors">
                  +92 311 9604749
                </a>
              </li>
              <li className="flex items-start space-x-2">
                <div className="w-4 h-4 text-blue-900 mt-1 flex-shrink-0 flex items-center justify-center">
                  <span className="text-[10px] font-bold">24H</span>
                </div>
                <span className="text-sm text-gray-600">Open 24 hours</span>
              </li>
              <li className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 text-blue-900 mt-1 flex-shrink-0" />
                <span className="text-sm text-gray-600">Lahore, Pakistan</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-200 mt-8 pt-8 text-center">
          <p className="text-sm text-gray-600">
            &copy; {new Date().getFullYear()} Zhao Beauty Tech. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

import { useState, useEffect } from 'react';
import { Mail, Lock, User as UserIcon, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface AuthPageProps {
  onNavigate: (page: string) => void;
  initialMode?: 'login' | 'signup';
}

export default function AuthPage({ onNavigate, initialMode = 'login' }: AuthPageProps) {
  const [isLogin, setIsLogin] = useState(initialMode === 'login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const { signIn, signUp, signInWithGoogle } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
  });

  useEffect(() => {
    if (initialMode === 'signup') setIsLogin(false);
    
    // Load remembered email
    const savedEmail = localStorage.getItem('remembered_email');
    if (savedEmail) {
      setFormData(prev => ({ ...prev, email: savedEmail }));
      setRememberMe(true);
    }

    // Initialize Google Login
    const { google } = window as any;
    if (google && isLogin) {
      google.accounts.id.initialize({
        client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
        callback: handleGoogleResponse,
      });
      google.accounts.id.renderButton(
        document.getElementById('google-login-btn'),
        { theme: 'outline', size: 'large', width: '100%' }
      );
    }
  }, [initialMode, isLogin]);

  const handleGoogleResponse = async (response: any) => {
    setLoading(true);
    setError('');
    const { error } = await signInWithGoogle(response.credential);
    if (error) {
      setError(error.message || 'Google login failed');
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        // Handle Remember Me
        if (rememberMe) {
          localStorage.setItem('remembered_email', formData.email);
        } else {
          localStorage.removeItem('remembered_email');
        }

        const { error } = await signIn(formData.email, formData.password);
        if (error) throw error;
        
        const isAdminEmail = formData.email.toLowerCase() === 'admin@zhao.com' || formData.email.toLowerCase() === 'admin@zhaobeauty.com';
        if (isAdminEmail) {
          onNavigate('admin');
        } else {
          onNavigate('home');
        }
      } else {
        const { error } = await signUp(formData.email, formData.password, formData.fullName);
        if (error) throw error;
        onNavigate('home');
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An error occurred');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#F8FAFC] flex items-center justify-center p-4">
      {/* Dynamic Background */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-100/50 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-cyan-100/30 rounded-full blur-[120px]" />
      </div>

      <div className="w-full max-w-xl relative z-10 animate-scaleUp">
        <div className="text-center mb-10">
          <div className="w-24 h-24 rounded-3xl bg-white p-4 mx-auto mb-6 shadow-xl rotate-3 hover:rotate-0 transition-all duration-500 flex items-center justify-center border border-slate-100 group">
            <img 
              src="/images/logo.png" 
              alt="Zhao Beauty Logo" 
              className="w-full h-full object-contain filter drop-shadow-md group-hover:scale-110 transition-transform duration-500" 
            />
          </div>
          <h1 className="text-4xl font-black text-slate-900 mb-3 tracking-tight">
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </h1>
          <p className="text-slate-500 text-lg font-light">
            {isLogin
              ? 'Enter your credentials to access the terminal'
              : 'Join the premier aesthetic technology network'}
          </p>
        </div>

        <div className="rounded-[2.5rem] p-1 bg-white shadow-[0_20px_50px_-12px_rgba(0,0,0,0.1)] border border-slate-200">
          <div className="bg-white rounded-[2.4rem] p-8 md:p-12">
            <form onSubmit={handleSubmit} className="space-y-6">
              {!isLogin && (
                <div className="group">
                  <label className="block text-[10px] font-bold text-blue-900/40 uppercase tracking-[0.2em] mb-2 ml-1">
                    Your Full Name
                  </label>
                  <div className="relative">
                    <UserIcon className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 w-5 h-5 group-focus-within:text-blue-600 transition-colors" />
                    <input
                      type="text"
                      required
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      className="w-full pl-14 pr-6 py-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white transition-all font-light"
                      placeholder="Dr. Sarah Ahmed"
                    />
                  </div>
                </div>
              )}

              <div className="group">
                <label className="block text-[10px] font-bold text-blue-900/40 uppercase tracking-[0.2em] mb-2 ml-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 w-5 h-5 group-focus-within:text-blue-600 transition-colors" />
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full pl-14 pr-6 py-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white transition-all font-light"
                    placeholder="clinical.pro@zhao.com"
                  />
                </div>
              </div>

              <div className="group">
                <label className="block text-[10px] font-bold text-blue-900/40 uppercase tracking-[0.2em] mb-2 ml-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 w-5 h-5 group-focus-within:text-blue-600 transition-colors" />
                  <input
                    type="password"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full pl-14 pr-6 py-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white transition-all font-light"
                    placeholder="••••••••••••"
                  />
                </div>
              </div>

              {isLogin && (
                <div className="flex items-center justify-between px-1">
                  <label className="flex items-center space-x-2 cursor-pointer group">
                    <div 
                      className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-all ${
                        rememberMe ? 'bg-blue-900 border-blue-900' : 'bg-slate-50 border-slate-200'
                      }`}
                      onClick={() => setRememberMe(!rememberMe)}
                    >
                      {rememberMe && <ArrowRight className="w-3 h-3 text-white" />}
                    </div>
                    <span className="text-sm font-bold text-slate-500 group-hover:text-slate-900 transition-colors">Remember Me</span>
                  </label>
                  <button type="button" className="text-sm font-bold text-blue-900 hover:text-blue-700 transition-colors">Forgot Password?</button>
                </div>
              )}

              {error && (
                <div className="p-4 rounded-xl bg-red-50 border border-red-100">
                  <p className="text-sm text-red-600 text-center font-medium">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-2xl bg-blue-900 text-white font-bold shadow-lg shadow-blue-900/20 hover:bg-blue-800 transition-all active:scale-[0.98] disabled:opacity-50 text-base"
              >
                {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Create Account'}
              </button>
            </form>

            <div className="mt-8">
              <div className="relative flex items-center justify-center mb-6">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-100"></div></div>
                <span className="relative px-4 bg-white text-slate-400 text-[10px] font-bold uppercase tracking-widest">Or login with</span>
              </div>
              <div className="grid grid-cols-1 gap-4">
                <div id="google-login-btn" className="w-full"></div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-50 space-y-4 text-center">
              <button
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError('');
                }}
                className="text-blue-900 hover:text-blue-700 font-bold transition-colors text-sm"
              >
                {isLogin
                  ? "Don't have an account? Sign Up"
                  : "Already a member? Sign In"}
              </button>
              
              <button
                onClick={() => onNavigate('home')}
                className="w-full py-2 text-slate-400 hover:text-slate-600 font-medium text-sm transition-all flex items-center justify-center space-x-2 group"
              >
                <span>Continue as Guest</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { createContext, useEffect, useState, ReactNode, useContext } from 'react';
import { api } from '../lib/api';
import type { User, Profile } from '../lib/types';

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  isAdmin: boolean;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  signInWithGoogle: (token: string) => Promise<{ error: Error | null }>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const userData = await api.getMe();
          setUser(userData);
          setProfile(userData); // In MongoDB, user and profile can be the same document
        } catch (error) {
          console.error('Auth initialization error:', error);
          localStorage.removeItem('token');
          api.setToken(null);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const signUp = async (email: string, password: string, fullName: string) => {
    try {
      const { user: userData, token } = await api.register({
        email,
        password,
        full_name: fullName,
      });

      api.setToken(token);
      setUser(userData);
      setProfile(userData);
      return { error: null };
    } catch (error) {
      console.error('SignUp error:', error);
      return { error: error as Error };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const { user: userData, token } = await api.login({
        email,
        password,
      });

      api.setToken(token);
      setUser(userData);
      setProfile(userData);
      return { error: null };
    } catch (error) {
      console.error('SignIn error:', error);
      return { error: error as Error };
    }
  };

  const signInWithGoogle = async (googleToken: string) => {
    try {
      const { user: userData, token } = await api.loginWithGoogle(googleToken);
      api.setToken(token);
      setUser(userData);
      setProfile(userData);
      return { error: null };
    } catch (error) {
      console.error('Google SignIn error:', error);
      return { error: error as Error };
    }
  };

  const signOut = async () => {
    api.setToken(null);
    setProfile(null);
    setUser(null);
  };

  const refreshProfile = async () => {
    if (user) {
      try {
        const userData = await api.getMe();
        setUser(userData);
        setProfile(userData);
      } catch (error) {
        console.error('Refresh profile error:', error);
      }
    }
  };

  const value = {
    user,
    profile,
    isAdmin: user?.is_admin || false,
    loading,
    signUp,
    signIn,
    signOut,
    refreshProfile,
    signInWithGoogle,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

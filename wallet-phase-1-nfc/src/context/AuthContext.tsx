import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User, Session } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../utils/supabaseClient';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isLoggedIn: boolean;
  login: (email: string, pass: string) => Promise<{ success: boolean; message: string }>;
  signup: (email: string, pass: string, name: string) => Promise<{ success: boolean; message: string }>;
  resetPassword: (email: string) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  // Local fallback mock login state for testing without live Supabase keys
  const [mockUser, setMockUser] = useState<User | null>(() => {
    const savedMock = localStorage.getItem('nfc_mock_auth_user');
    return savedMock ? JSON.parse(savedMock) : null;
  });

  useEffect(() => {
    let isMounted = true;

    if (isSupabaseConfigured() && supabase) {
      // Fetch initial session
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (isMounted) {
          setSession(session);
          setUser(session?.user ?? null);
          setLoading(false);
        }
      });

      // Listen for real-time auth state changes (login, logout, email confirmation)
      const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
        if (isMounted) {
          if (event === 'USER_UPDATED' || event === 'SIGNED_IN') {
            console.log('Supabase Auth Event:', event, 'User confirmed:', session?.user?.email);
          }
          setSession(session);
          setUser(session?.user ?? null);
          setLoading(false);
        }
      });

      return () => {
        subscription.unsubscribe();
        isMounted = false;
      };
    } else {
      // Local fallback mode
      setUser(mockUser);
      setLoading(false);
    }
  }, [mockUser]);

  const login = async (email: string, pass: string): Promise<{ success: boolean; message: string }> => {
    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password: pass,
      });

      if (error) {
        return { success: false, message: error.message };
      }
      return { success: true, message: 'Login successful!' };
    } else {
      // Mock login for offline/local development
      const dummyUser = {
        id: 'alex',
        email,
        user_metadata: { full_name: 'Alex Johnson' },
      } as unknown as User;

      setMockUser(dummyUser);
      localStorage.setItem('nfc_mock_auth_user', JSON.stringify(dummyUser));
      return { success: true, message: 'Logged in locally (Mock Mode)!' };
    }
  };

  const signup = async (email: string, pass: string, name: string): Promise<{ success: boolean; message: string }> => {
    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase.auth.signUp({
        email,
        password: pass,
        options: {
          data: { full_name: name },
        },
      });

      if (error) {
        return { success: false, message: error.message };
      }
      return { success: true, message: 'Account created! Please check your email to confirm.' };
    } else {
      const dummyUser = {
        id: email.split('@')[0],
        email,
        user_metadata: { full_name: name },
      } as unknown as User;

      setMockUser(dummyUser);
      localStorage.setItem('nfc_mock_auth_user', JSON.stringify(dummyUser));
      return { success: true, message: 'Account created locally (Mock Mode)!' };
    }
  };

  const resetPassword = async (email: string): Promise<{ success: boolean; message: string }> => {
    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/login`,
      });

      if (error) {
        return { success: false, message: error.message };
      }
      return { success: true, message: 'Password reset link sent to your email address!' };
    } else {
      return { success: true, message: 'Password reset link sent to your email address!' };
    }
  };

  const logout = async () => {
    if (isSupabaseConfigured() && supabase) {
      await supabase.auth.signOut();
    }
    setMockUser(null);
    localStorage.removeItem('nfc_mock_auth_user');
    setUser(null);
    setSession(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        isLoggedIn: !!user,
        login,
        signup,
        resetPassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

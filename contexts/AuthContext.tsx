import createContextHook from '@nkzw/create-context-hook';
import { useEffect, useState, useCallback, useMemo } from 'react';
import { User } from '../types';
import { supabase } from '../constants/supabase';
import type { Session, User as SupabaseUser, AuthChangeEvent } from '@supabase/supabase-js';

interface AuthState {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ error?: string }>;
  register: (userData: Omit<User, 'id' | 'createdAt'> & { password: string }) => Promise<{ error?: string }>;
  logout: () => Promise<void>;
}

export const [AuthProvider, useAuth] = createContextHook<AuthState>(() => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadUserProfile = useCallback(async (supabaseUser: SupabaseUser) => {
    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', supabaseUser.id)
        .single();

      if (error) {
        console.error('Error loading profile:', error);
        return;
      }

      if (profile) {
        const userProfile: User = {
          id: profile.id,
          name: profile.name,
          email: supabaseUser.email || '',
          phone: profile.phone,
          idNumber: profile.id_number,
          idType: profile.id_type,
          role: profile.role,
          address: profile.address || undefined,
          createdAt: profile.created_at,
        };
        setUser(userProfile);
      }
    } catch (error) {
      console.error('Failed to load user profile:', error);
    }
  }, []);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }: { data: { session: Session | null } }) => {
      setSession(session);
      if (session?.user) {
        loadUserProfile(session.user);
      }
      setIsLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event: AuthChangeEvent, session: Session | null) => {
      console.log('Auth state changed:', event, session?.user?.email);
      setSession(session);
      
      if (session?.user) {
        await loadUserProfile(session.user);
      } else {
        setUser(null);
      }
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [loadUserProfile]);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('Login error:', error);
        return { error: error.message };
      }

      if (data.user) {
        await loadUserProfile(data.user);
      }

      return {};
    } catch (error) {
      console.error('Login failed:', error);
      return { error: 'Login failed. Please try again.' };
    }
  }, [loadUserProfile]);

  const register = useCallback(async (userData: Omit<User, 'id' | 'createdAt'> & { password: string }) => {
    try {
      // Auto-detect role based on email or special identifier
      let detectedRole = userData.role || 'user';
      
      // Check if email contains manager domain or special suffix
      const email = userData.email.toLowerCase();
      if (email.endsWith('@manager.com') || email.includes('.manager@')) {
        detectedRole = 'manager';
      }
      
      // Check if name contains special manager code (e.g., "[MGR]" prefix)
      if (userData.name.startsWith('[MGR]') || userData.name.startsWith('[MANAGER]')) {
        detectedRole = 'manager';
      }
      
      // Note: Admins are created manually in Supabase dashboard
      // by updating the role field in the profiles table
      
      const { data, error } = await supabase.auth.signUp({
        email: userData.email,
        password: userData.password,
        options: {
          data: {
            name: userData.name.replace(/^\[(MGR|MANAGER)\]\s*/i, ''), // Remove manager prefix from name
            phone: userData.phone,
            id_number: userData.idNumber,
            id_type: userData.idType,
            role: detectedRole,
            address: userData.address,
          },
        },
      });

      if (error) {
        console.error('Registration error:', error);
        return { error: error.message };
      }

      if (data.user) {
        // Profile will be created automatically by the trigger
        // Load the profile after a short delay to ensure it's created
        setTimeout(() => {
          loadUserProfile(data.user!);
        }, 1000);
      }

      return {};
    } catch (error) {
      console.error('Registration failed:', error);
      return { error: 'Registration failed. Please try again.' };
    }
  }, [loadUserProfile]);

  const logout = useCallback(async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
      setSession(null);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  }, []);

  return useMemo(() => ({
    user,
    session,
    isLoading,
    isAuthenticated: !!user && !!session,
    login,
    register,
    logout,
  }), [user, session, isLoading, login, register, logout]);
});
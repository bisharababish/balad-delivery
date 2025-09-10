import createContextHook from '@nkzw/create-context-hook';
import { useEffect, useState, useCallback, useMemo } from 'react';
import { User, UserRole } from '../types';
import { supabase } from '../constants/supabase';
import type { Session, User as SupabaseUser, AuthChangeEvent } from '@supabase/supabase-js';

interface AuthState {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isGuest: boolean;
  login: (email: string, password: string) => Promise<{ error?: string }>;
  register: (userData: Omit<User, 'id' | 'createdAt'> & { password: string }) => Promise<{ error?: string }>;
  logout: () => Promise<void>;
  enterGuestMode: () => void;
}

// Helper function to detect role from email
const detectRoleFromEmail = (email: string): UserRole => {
  if (email.includes('@admin') || email.includes('admin@')) {
    return 'admin';
  }
  if (email.includes('@manager') || email.includes('manager@')) {
    return 'manager';
  }
  return 'customer';
};

// Helper function to normalize role from database
const normalizeRole = (role: string): UserRole => {
  if (role === 'customer' || role === 'user') return 'customer';
  if (role === 'manager') return 'manager';
  if (role === 'admin') return 'admin';
  return 'customer'; // fallback
};

export const [AuthProvider, useAuth] = createContextHook<AuthState>(() => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(false);

  const loadUserProfile = useCallback(async (supabaseUser: SupabaseUser, retryCount = 0): Promise<void> => {
    try {
      console.log('Loading profile for user:', supabaseUser.id);

      // Try to load from users table
      const { data: profile, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', supabaseUser.id)
        .single();

      if (error) {
        console.error('Error loading profile:', error);

        // If it's a recursion error or table not found, use fallback immediately
        if (error.code === '42P17' || error.code === 'PGRST205' || error.message?.includes('recursion')) {
          console.log('Database schema issue detected, using fallback profile');
          const fallbackUser: User = {
            id: supabaseUser.id,
            name: supabaseUser.email?.split('@')[0] || 'User',
            email: supabaseUser.email || '',
            phone: '',
            idNumber: '',
            idType: 'palestinian',
            role: detectRoleFromEmail(supabaseUser.email || ''),
            createdAt: new Date().toISOString(),
          };
          setUser(fallbackUser);
          setIsLoading(false);
          return;
        }

        // If profile not found and this is a retry (likely after registration), try again
        if (error.code === 'PGRST116' && retryCount < 3) {
          console.log(`Profile not found, retrying... (${retryCount + 1}/3)`);
          await new Promise(resolve => setTimeout(resolve, 1000));
          return loadUserProfile(supabaseUser, retryCount + 1);
        }

        // If we can't load the profile, create a fallback user
        console.log('Creating fallback user profile');
        const fallbackUser: User = {
          id: supabaseUser.id,
          name: supabaseUser.email?.split('@')[0] || 'User',
          email: supabaseUser.email || '',
          phone: '',
          idNumber: '',
          idType: 'palestinian',
          role: detectRoleFromEmail(supabaseUser.email || ''),
          createdAt: new Date().toISOString(),
        };
        setUser(fallbackUser);
        setIsLoading(false);
        return;
      }

      if (profile) {
        console.log('Profile loaded successfully:', profile);
        const userProfile: User = {
          id: profile.id,
          name: profile.full_name,
          email: profile.email || supabaseUser.email || '',
          phone: profile.phone || '',
          idNumber: profile.phone || '', // Using phone as ID for now
          idType: 'palestinian', // Default value
          role: normalizeRole(profile.role),
          address: profile.address || undefined,
          createdAt: profile.created_at,
        };
        setUser(userProfile);
        setIsLoading(false);
      } else {
        console.log('No profile data received');
        setIsLoading(false);
      }
    } catch (error) {
      console.error('Failed to load user profile:', error);
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    console.log('AuthContext - Initializing auth state');
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }: { data: { session: Session | null } }) => {
      console.log('AuthContext - Initial session:', !!session, session?.user?.email);
      setSession(session);
      if (session?.user) {
        loadUserProfile(session.user, 0);
      } else {
        console.log('AuthContext - No initial session, setting loading to false');
        setIsLoading(false);
      }
    }).catch((error: any) => {
      console.error('AuthContext - Error getting initial session:', error);
      // On error, still set loading to false to prevent infinite loading
      setIsLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event: AuthChangeEvent, session: Session | null) => {
      console.log('AuthContext - Auth state changed:', event, session?.user?.email);
      setSession(session);

      if (session?.user) {
        // Clear guest mode when a real session is detected
        setIsGuest(false);
        await loadUserProfile(session.user, 0);
      } else {
        console.log('AuthContext - No session, clearing user');
        setUser(null);
        setIsLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, [loadUserProfile]);

  const login = useCallback(async (email: string, password: string) => {
    try {
      // Clear guest mode if it was set
      setIsGuest(false);

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('Login error:', error);
        return { error: error.message };
      }

      if (data.user && data.session) {
        console.log('User logged in successfully:', data.user.email);
        setSession(data.session);
        // Wait for profile to load
        await loadUserProfile(data.user, 0);
        // Add a small delay to ensure state updates propagate
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      return {};
    } catch (error) {
      console.error('Login failed:', error);
      return { error: 'Login failed. Please try again.' };
    }
  }, [loadUserProfile]);

  const register = useCallback(async (userData: Omit<User, 'id' | 'createdAt'> & { password: string }) => {
    try {
      // Auto-detect role based on email pattern
      // The database trigger will handle role assignment based on email:
      // - @manager. -> manager role
      // - @admin. -> admin role  
      // - default -> customer role
      let detectedRole = userData.role || detectRoleFromEmail(userData.email);

      const { data, error } = await supabase.auth.signUp({
        email: userData.email,
        password: userData.password,
        options: {
          data: {
            full_name: userData.name,
            phone: userData.phone,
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
        console.log('User registered successfully:', data.user.email);
        // Profile will be created automatically by the trigger
        // Load the profile after a short delay to ensure it's created
        setTimeout(() => {
          loadUserProfile(data.user!, 0);
        }, 2000);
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
      setIsGuest(false);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  }, []);

  const enterGuestMode = useCallback(() => {
    console.log('Entering guest mode');
    setIsGuest(true);
    setUser(null);
    setSession(null);
    setIsLoading(false);
  }, []);

  return useMemo(() => ({
    user,
    session,
    isLoading,
    isAuthenticated: !!user && !!session,
    isGuest,
    login,
    register,
    logout,
    enterGuestMode,
  }), [user, session, isLoading, isGuest, login, register, logout, enterGuestMode]);
});
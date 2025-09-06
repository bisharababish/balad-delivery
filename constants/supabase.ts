import { createClient } from '@supabase/supabase-js';

// IMPORTANT: To connect to Supabase:
// 1. Go to https://supabase.com and create a new project
// 2. In your project settings, find your project URL and anon key
// 3. Replace the values below with your actual credentials
// Example:
// const supabaseUrl = 'https://your-project.supabase.co';
// const supabaseAnonKey = 'your-anon-key-here';

const supabaseUrl = 'https://fpaxpetxxpogxnxjjgnx.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZwYXhwZXR4eHBvZ3hueGpqZ254Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTcxNTQzOTcsImV4cCI6MjA3MjczMDM5N30.pwuxcWD9wm79wdpgPtTj15cXbu6rteUeV7cdSl__pME';

// Create client with error handling for invalid URLs
let supabase: any;
try {
  supabase = createClient(supabaseUrl, supabaseAnonKey);
  console.log('✅ Supabase client initialized successfully');
} catch (error) {
  console.error('Failed to initialize Supabase:', error);
  // Provide mock client as fallback
  supabase = {
    auth: {
      signUp: async () => ({ data: null, error: new Error('Supabase initialization failed') }),
      signInWithPassword: async () => ({ data: null, error: new Error('Supabase initialization failed') }),
      signOut: async () => ({ error: new Error('Supabase initialization failed') }),
      getSession: async () => ({ data: null, error: new Error('Supabase initialization failed') }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } })
    },
    from: () => ({
      select: async () => ({ data: null, error: new Error('Supabase initialization failed') }),
      insert: async () => ({ data: null, error: new Error('Supabase initialization failed') }),
      update: async () => ({ data: null, error: new Error('Supabase initialization failed') }),
      delete: async () => ({ data: null, error: new Error('Supabase initialization failed') }),
      eq: () => ({
        single: async () => ({ data: null, error: new Error('Supabase initialization failed') })
      })
    })
  };
}

export { supabase };

// Database types
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          name: string;
          phone: string;
          id_number: string;
          id_type: 'palestinian' | 'israeli';
          role: 'user' | 'manager' | 'admin';
          address: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          name: string;
          phone: string;
          id_number: string;
          id_type: 'palestinian' | 'israeli';
          role?: 'user' | 'manager' | 'admin';
          address?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          phone?: string;
          id_number?: string;
          id_type?: 'palestinian' | 'israeli';
          role?: 'user' | 'manager' | 'admin';
          address?: string | null;
          updated_at?: string;
        };
      };
      restaurants: {
        Row: {
          id: string;
          name: string;
          description: string;
          image: string;
          manager_id: string;
          category: string;
          rating: number;
          delivery_time: string;
          delivery_fee: number;
          min_order: number;
          is_open: boolean;
          address: string;
          phone: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description: string;
          image: string;
          manager_id: string;
          category: string;
          rating?: number;
          delivery_time: string;
          delivery_fee: number;
          min_order: number;
          is_open?: boolean;
          address: string;
          phone: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string;
          image?: string;
          manager_id?: string;
          category?: string;
          rating?: number;
          delivery_time?: string;
          delivery_fee?: number;
          min_order?: number;
          is_open?: boolean;
          address?: string;
          phone?: string;
          updated_at?: string;
        };
      };
      products: {
        Row: {
          id: string;
          restaurant_id: string;
          name: string;
          description: string;
          price: number;
          discount_price: number | null;
          image: string;
          category: string;
          is_available: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          restaurant_id: string;
          name: string;
          description: string;
          price: number;
          discount_price?: number | null;
          image: string;
          category: string;
          is_available?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          restaurant_id?: string;
          name?: string;
          description?: string;
          price?: number;
          discount_price?: number | null;
          image?: string;
          category?: string;
          is_available?: boolean;
          updated_at?: string;
        };
      };
      orders: {
        Row: {
          id: string;
          user_id: string;
          restaurant_id: string;
          items: any;
          total_amount: number;
          delivery_fee: number;
          status: 'pending' | 'confirmed' | 'preparing' | 'delivering' | 'delivered' | 'cancelled';
          delivery_address: string;
          customer_name: string;
          customer_phone: string;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          restaurant_id: string;
          items: any;
          total_amount: number;
          delivery_fee: number;
          status?: 'pending' | 'confirmed' | 'preparing' | 'delivering' | 'delivered' | 'cancelled';
          delivery_address: string;
          customer_name: string;
          customer_phone: string;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          restaurant_id?: string;
          items?: any;
          total_amount?: number;
          delivery_fee?: number;
          status?: 'pending' | 'confirmed' | 'preparing' | 'delivering' | 'delivered' | 'cancelled';
          delivery_address?: string;
          customer_name?: string;
          customer_phone?: string;
          notes?: string | null;
          updated_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
  };
}
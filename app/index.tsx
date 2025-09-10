import { Redirect } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { theme } from '../constants/theme';
import { useEffect, useState } from 'react';

export default function RootIndex() {
  const { user, isLoading, session, isGuest, isAuthenticated } = useAuth();
  const [loadingTimeout, setLoadingTimeout] = useState(false);

  console.log('RootIndex - isLoading:', isLoading, 'session:', !!session, 'user:', !!user, 'user role:', user?.role, 'isGuest:', isGuest, 'isAuthenticated:', isAuthenticated);

  // Set a timeout to prevent infinite loading
  useEffect(() => {
    const timer = setTimeout(() => {
      if (isLoading) {
        console.log('Loading timeout reached');
        setLoadingTimeout(true);
      }
    }, 5000); // 5 second timeout

    return () => clearTimeout(timer);
  }, [isLoading]);

  // Show loading while checking authentication state
  if (isLoading && !loadingTimeout) {
    console.log('RootIndex - Showing loading spinner');
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  // If guest mode, go directly to home tabs
  if (isGuest) {
    console.log('RootIndex - Guest mode, redirecting to home tabs');
    return <Redirect href="/(tabs)/home" />;
  }

  // If not authenticated and not guest, go to login
  if (!isAuthenticated && !isGuest) {
    console.log('RootIndex - Not authenticated, redirecting to login');
    return <Redirect href="/(auth)/login" />;
  }

  // If authenticated but no user profile yet, wait a bit more or use fallback
  if (isAuthenticated && !user && !loadingTimeout) {
    console.log('RootIndex - Authenticated but no user profile, waiting...');
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  // If we have a session but still no user after timeout, redirect to home as fallback
  if (isAuthenticated && !user && loadingTimeout) {
    console.log('RootIndex - Authenticated but no user profile after timeout, redirecting to home');
    return <Redirect href="/(tabs)/home" />;
  }

  // Route based on user role
  if (user?.role === 'admin') {
    console.log('RootIndex - Admin user, redirecting to admin dashboard');
    return <Redirect href="/(admin)/dashboard" />;
  }

  if (user?.role === 'manager') {
    console.log('RootIndex - Manager user, redirecting to manager products');
    return <Redirect href="/(manager)/products" />;
  }

  // Default to home for regular users (customer/user) or fallback
  console.log('RootIndex - Customer/regular user or fallback, redirecting to home');
  return <Redirect href="/(tabs)/home" />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  loadingText: {
    marginTop: 16,
    color: theme.colors.text,
    fontSize: 16,
  },
});
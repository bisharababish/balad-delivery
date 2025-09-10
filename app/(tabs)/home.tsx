import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  TextInput,
  ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { Search, MapPin, Star, Clock, Shield, Store } from 'lucide-react-native';
import { theme } from '../../constants/theme';
import { Restaurant } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

const categories = ['All', 'Palestinian', 'Italian', 'Desserts', 'Fast Food'];

// Sample restaurants for demo
const sampleRestaurants: Restaurant[] = [
  {
    id: '1',
    name: 'Falafel House',
    description: 'Authentic Palestinian falafel and hummus',
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400',
    managerId: 'manager1',
    category: 'Palestinian',
    rating: 4.5,
    deliveryTime: '25-35 min',
    deliveryFee: 15,
    minOrder: 50,
    isOpen: true,
    address: 'Bethlehem Old City',
    phone: '+970-2-274-1234'
  },
  {
    id: '2',
    name: 'Mama Rosa',
    description: 'Traditional Italian pizza and pasta',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400',
    managerId: 'manager2',
    category: 'Italian',
    rating: 4.2,
    deliveryTime: '30-40 min',
    deliveryFee: 20,
    minOrder: 80,
    isOpen: true,
    address: 'Beit Jala Center',
    phone: '+970-2-274-5678'
  },
  {
    id: '3',
    name: 'Sweet Dreams',
    description: 'Delicious desserts and pastries',
    image: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400',
    managerId: 'manager3',
    category: 'Desserts',
    rating: 4.8,
    deliveryTime: '15-25 min',
    deliveryFee: 10,
    minOrder: 30,
    isOpen: false,
    address: 'Bethlehem Center',
    phone: '+970-2-274-9999'
  }
];

export default function HomeScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const { user, isGuest } = useAuth();

  const restaurants: Restaurant[] = sampleRestaurants;
  const filteredRestaurants = restaurants.filter(restaurant => {
    const matchesSearch = restaurant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         restaurant.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || restaurant.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const renderRestaurant = ({ item }: { item: Restaurant }) => (
    <TouchableOpacity
      style={styles.restaurantCard}
      onPress={() => router.push(`/restaurant/${item.id}`)}
      testID={`restaurant-${item.id}`}
    >
      <Image source={{ uri: item.image }} style={styles.restaurantImage} />
      <View style={styles.restaurantInfo}>
        <Text style={styles.restaurantName}>{item.name}</Text>
        <Text style={styles.restaurantDescription} numberOfLines={2}>
          {item.description}
        </Text>
        <View style={styles.restaurantMeta}>
          <View style={styles.metaItem}>
            <Star size={16} color={theme.colors.warning} fill={theme.colors.warning} />
            <Text style={styles.metaText}>{item.rating}</Text>
          </View>
          <View style={styles.metaItem}>
            <Clock size={16} color={theme.colors.textSecondary} />
            <Text style={styles.metaText}>{item.deliveryTime}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaText}>₪{item.deliveryFee} delivery</Text>
          </View>
        </View>
        {!item.isOpen && (
          <View style={styles.closedBadge}>
            <Text style={styles.closedText}>Closed</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        {/* Welcome message with role indicator */}
        {user && (
          <View style={styles.welcomeContainer}>
            <Text style={styles.welcomeText}>
              Welcome back, {user.name}!
            </Text>
            {user.role !== 'customer' && (
              <View style={styles.roleBadge}>
                {user.role === 'admin' ? (
                  <Shield size={14} color="#fff" />
                ) : (
                  <Store size={14} color="#fff" />
                )}
                <Text style={styles.roleBadgeText}>
                  {user.role === 'admin' ? 'Admin' : 'Manager'}
                </Text>
              </View>
            )}
          </View>
        )}
        {isGuest && (
          <View style={styles.welcomeContainer}>
            <Text style={styles.welcomeText}>Welcome, Guest!</Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
              <Text style={styles.signInLink}>Sign in for full access</Text>
            </TouchableOpacity>
          </View>
        )}
        
        <View style={styles.locationContainer}>
          <MapPin size={20} color={theme.colors.primary} />
          <Text style={styles.locationText}>Bethlehem Area</Text>
        </View>
        
        <View style={styles.searchContainer}>
          <Search size={20} color={theme.colors.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search restaurants..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoriesContainer}
        >
          {categories.map(category => (
            <TouchableOpacity
              key={category}
              style={[
                styles.categoryChip,
                selectedCategory === category && styles.categoryChipActive,
              ]}
              onPress={() => setSelectedCategory(category)}
            >
              <Text
                style={[
                  styles.categoryText,
                  selectedCategory === category && styles.categoryTextActive,
                ]}
              >
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {filteredRestaurants.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>No restaurants available</Text>
          <Text style={styles.emptyText}>Restaurants will appear here once they&apos;re added to the system</Text>
        </View>
      ) : (
        <FlatList
          data={filteredRestaurants}
          renderItem={renderRestaurant}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    backgroundColor: theme.colors.surface,
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    marginBottom: theme.spacing.md,
  },
  locationText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.lg,
    paddingHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  searchInput: {
    flex: 1,
    paddingVertical: theme.spacing.sm,
    paddingLeft: theme.spacing.sm,
    fontSize: 16,
    color: theme.colors.text,
  },
  categoriesContainer: {
    flexDirection: 'row',
  },
  categoryChip: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.round,
    backgroundColor: theme.colors.background,
    marginRight: theme.spacing.sm,
  },
  categoryChipActive: {
    backgroundColor: theme.colors.primary,
  },
  categoryText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  categoryTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  listContent: {
    padding: theme.spacing.md,
  },
  restaurantCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    marginBottom: theme.spacing.md,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  restaurantImage: {
    width: '100%',
    height: 180,
  },
  restaurantInfo: {
    padding: theme.spacing.md,
  },
  restaurantName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  restaurantDescription: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
  },
  restaurantMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  metaText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  closedBadge: {
    position: 'absolute',
    top: theme.spacing.sm,
    right: theme.spacing.sm,
    backgroundColor: theme.colors.error,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.sm,
  },
  closedText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  emptyText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  welcomeContainer: {
    marginBottom: theme.spacing.md,
  },
  welcomeText: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  signInLink: {
    fontSize: 14,
    color: theme.colors.primary,
    textDecorationLine: 'underline',
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.sm,
    alignSelf: 'flex-start',
    gap: 4,
  },
  roleBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
});
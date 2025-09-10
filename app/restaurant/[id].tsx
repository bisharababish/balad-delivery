import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
} from 'react-native';

import { useLocalSearchParams, Stack } from 'expo-router';
import { Star, Clock, MapPin, Phone, Plus } from 'lucide-react-native';
import { theme } from '../../constants/theme';

import { Product, Restaurant } from '../../types';
import { useCart } from '../../contexts/CartContext';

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

// Sample products for demo
const sampleProducts: Product[] = [
  {
    id: '1',
    restaurantId: '1',
    name: 'Falafel Plate',
    description: 'Fresh falafel with hummus, tahini, and pita bread',
    price: 25,
    image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=300',
    category: 'Main Dishes',
    isAvailable: true
  },
  {
    id: '2',
    restaurantId: '1',
    name: 'Hummus Bowl',
    description: 'Creamy hummus with olive oil and warm pita',
    price: 18,
    image: 'https://images.unsplash.com/photo-1571197119282-7c4e2b2d3a6d?w=300',
    category: 'Appetizers',
    isAvailable: true
  },
  {
    id: '3',
    restaurantId: '2',
    name: 'Margherita Pizza',
    description: 'Classic pizza with tomato, mozzarella, and basil',
    price: 45,
    discountPrice: 35,
    image: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=300',
    category: 'Pizza',
    isAvailable: true
  },
  {
    id: '4',
    restaurantId: '3',
    name: 'Chocolate Cake',
    description: 'Rich chocolate cake with cream frosting',
    price: 22,
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=300',
    category: 'Desserts',
    isAvailable: true
  }
];

export default function RestaurantScreen() {
  const { id } = useLocalSearchParams();
  const { addToCart } = useCart();
  const restaurant = sampleRestaurants.find(r => r.id === id);
  const products: Product[] = sampleProducts.filter(p => p.restaurantId === id);
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', ...new Set(products.map(p => p.category))];
  const filteredProducts = selectedCategory === 'All'
    ? products
    : products.filter(p => p.category === selectedCategory);

  if (!restaurant) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>Restaurant not found</Text>
        <Text style={styles.emptyText}>This restaurant is not available at the moment</Text>
      </View>
    );
  }

  const handleAddToCart = (product: Product) => {
    if (restaurant) {
      addToCart(product, restaurant.name, restaurant.id);
      Alert.alert('Added to Cart', `${product.name} has been added to your cart`);
    }
  };

  const renderProduct = ({ item }: { item: Product }) => (
    <View style={styles.productCard}>
      <Image source={{ uri: item.image }} style={styles.productImage} />
      <View style={styles.productInfo}>
        <Text style={styles.productName}>{item.name}</Text>
        <Text style={styles.productDescription} numberOfLines={2}>
          {item.description}
        </Text>
        <View style={styles.productFooter}>
          <View style={styles.priceContainer}>
            <Text style={styles.productPrice}>
              ₪{item.discountPrice || item.price}
            </Text>
            {item.discountPrice && (
              <Text style={styles.originalPrice}>₪{item.price}</Text>
            )}
          </View>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => handleAddToCart(item)}
          >
            <Plus size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <>
      <Stack.Screen options={{ title: restaurant.name }} />
      <ScrollView style={styles.container}>
        <Image source={{ uri: restaurant.image }} style={styles.headerImage} />

        <View style={styles.restaurantInfo}>
          <Text style={styles.restaurantName}>{restaurant.name}</Text>
          <Text style={styles.restaurantDescription}>{restaurant.description}</Text>

          <View style={styles.metaContainer}>
            <View style={styles.metaItem}>
              <Star size={16} color={theme.colors.warning} fill={theme.colors.warning} />
              <Text style={styles.metaText}>{restaurant.rating}</Text>
            </View>
            <View style={styles.metaItem}>
              <Clock size={16} color={theme.colors.textSecondary} />
              <Text style={styles.metaText}>{restaurant.deliveryTime}</Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={styles.metaText}>₪{restaurant.deliveryFee} delivery</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <MapPin size={16} color={theme.colors.textSecondary} />
            <Text style={styles.infoText}>{restaurant.address}</Text>
          </View>
          <View style={styles.infoRow}>
            <Phone size={16} color={theme.colors.textSecondary} />
            <Text style={styles.infoText}>{restaurant.phone}</Text>
          </View>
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

        <View style={styles.productsContainer}>
          {filteredProducts.map(product => (
            <View key={product.id}>
              {renderProduct({ item: product })}
            </View>
          ))}
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  headerImage: {
    width: '100%',
    height: 200,
  },
  restaurantInfo: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.sm,
  },
  restaurantName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  restaurantDescription: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.md,
  },
  metaContainer: {
    flexDirection: 'row',
    gap: theme.spacing.lg,
    marginBottom: theme.spacing.md,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  metaText: {
    fontSize: 14,
    color: theme.colors.text,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.sm,
  },
  infoText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  categoriesContainer: {
    backgroundColor: theme.colors.surface,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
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
  productsContainer: {
    padding: theme.spacing.md,
  },
  productCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    marginBottom: theme.spacing.md,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  productImage: {
    width: 100,
    height: 100,
  },
  productInfo: {
    flex: 1,
    padding: theme.spacing.md,
  },
  productName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  productDescription: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
  },
  productFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  originalPrice: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    textDecorationLine: 'line-through',
  },
  addButton: {
    backgroundColor: theme.colors.primary,
    width: 32,
    height: 32,
    borderRadius: theme.borderRadius.round,
    justifyContent: 'center',
    alignItems: 'center',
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
});
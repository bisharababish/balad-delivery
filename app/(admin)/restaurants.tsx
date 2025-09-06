import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
} from 'react-native';
import { MoreVertical } from 'lucide-react-native';
import { theme } from '../../constants/theme';
import { Restaurant } from '../../types';

export default function AdminRestaurantsScreen() {
  const renderRestaurant = ({ item }: { item: Restaurant }) => (
    <View style={styles.restaurantCard}>
      <Image source={{ uri: item.image }} style={styles.restaurantImage} />
      <View style={styles.restaurantInfo}>
        <Text style={styles.restaurantName}>{item.name}</Text>
        <Text style={styles.restaurantCategory}>{item.category}</Text>
        <View style={styles.restaurantMeta}>
          <Text style={[styles.statusBadge, item.isOpen ? styles.openBadge : styles.closedBadge]}>
            {item.isOpen ? 'Open' : 'Closed'}
          </Text>
          <Text style={styles.rating}>⭐ {item.rating}</Text>
        </View>
      </View>
      <TouchableOpacity style={styles.menuButton}>
        <MoreVertical size={20} color={theme.colors.textSecondary} />
      </TouchableOpacity>
    </View>
  );

  const restaurants: Restaurant[] = [];

  if (restaurants.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>No restaurants registered</Text>
        <Text style={styles.emptyText}>Restaurant registrations will appear here</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={restaurants}
        renderItem={renderRestaurant}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  listContent: {
    padding: theme.spacing.md,
  },
  restaurantCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    flexDirection: 'row',
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  restaurantImage: {
    width: 60,
    height: 60,
    borderRadius: theme.borderRadius.md,
  },
  restaurantInfo: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  restaurantName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
  },
  restaurantCategory: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  restaurantMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.xs,
  },
  statusBadge: {
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.sm,
  },
  openBadge: {
    backgroundColor: theme.colors.success + '20',
    color: theme.colors.success,
  },
  closedBadge: {
    backgroundColor: theme.colors.error + '20',
    color: theme.colors.error,
  },
  rating: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  menuButton: {
    padding: theme.spacing.xs,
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
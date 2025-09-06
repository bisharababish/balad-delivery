import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { CheckCircle, Clock, XCircle } from 'lucide-react-native';
import { theme } from '../../constants/theme';
import { Order } from '../../types';

export default function ManagerOrdersScreen() {
  const handleUpdateStatus = (order: Order, newStatus: Order['status']) => {
    Alert.alert(
      'Update Status',
      `Change order ${order.id.slice(0, 8)} status to ${newStatus}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Update', onPress: () => console.log('Status updated') },
      ]
    );
  };

  const renderOrder = ({ item }: { item: Order }) => (
    <View style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <Text style={styles.orderId}>Order #{item.id.slice(0, 8)}</Text>
        <Text style={styles.orderTime}>
          {new Date(item.createdAt).toLocaleTimeString()}
        </Text>
      </View>

      <View style={styles.customerInfo}>
        <Text style={styles.customerName}>{item.customerName}</Text>
        <Text style={styles.customerPhone}>{item.customerPhone}</Text>
        <Text style={styles.customerAddress}>{item.deliveryAddress}</Text>
      </View>

      <View style={styles.orderItems}>
        {item.items.map((orderItem, index) => (
          <Text key={index} style={styles.itemText}>
            {orderItem.quantity}x {orderItem.productName} - ₪{orderItem.price * orderItem.quantity}
          </Text>
        ))}
      </View>

      <View style={styles.orderFooter}>
        <Text style={styles.totalText}>
          Total: ₪{item.totalAmount + item.deliveryFee}
        </Text>
        <View style={styles.statusButtons}>
          {item.status === 'pending' && (
            <>
              <TouchableOpacity
                style={[styles.statusButton, styles.confirmButton]}
                onPress={() => handleUpdateStatus(item, 'confirmed')}
              >
                <CheckCircle size={16} color="#fff" />
                <Text style={styles.statusButtonText}>Confirm</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.statusButton, styles.cancelButton]}
                onPress={() => handleUpdateStatus(item, 'cancelled')}
              >
                <XCircle size={16} color="#fff" />
                <Text style={styles.statusButtonText}>Cancel</Text>
              </TouchableOpacity>
            </>
          )}
          {item.status === 'confirmed' && (
            <TouchableOpacity
              style={[styles.statusButton, styles.preparingButton]}
              onPress={() => handleUpdateStatus(item, 'preparing')}
            >
              <Clock size={16} color="#fff" />
              <Text style={styles.statusButtonText}>Start Preparing</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );

  const orders: Order[] = [];

  if (orders.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>No orders yet</Text>
        <Text style={styles.emptyText}>Orders from customers will appear here</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={orders}
        renderItem={renderOrder}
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
  orderCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
  },
  orderId: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  orderTime: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  customerInfo: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: theme.colors.border,
    paddingVertical: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  customerName: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
  },
  customerPhone: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  customerAddress: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  orderItems: {
    marginBottom: theme.spacing.md,
  },
  itemText: {
    fontSize: 14,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  statusButtons: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  statusButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  confirmButton: {
    backgroundColor: theme.colors.success,
  },
  cancelButton: {
    backgroundColor: theme.colors.error,
  },
  preparingButton: {
    backgroundColor: theme.colors.info,
  },
  statusButtonText: {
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
});
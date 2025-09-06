import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { TrendingUp, Package, DollarSign, Users } from 'lucide-react-native';
import { theme } from '../../constants/theme';

export default function ManagerAnalyticsScreen() {
  const stats = [
    { label: 'Total Revenue', value: '₪12,450', icon: DollarSign, color: theme.colors.success },
    { label: 'Orders Today', value: '24', icon: Package, color: theme.colors.primary },
    { label: 'Avg Order Value', value: '₪85', icon: TrendingUp, color: theme.colors.warning },
    { label: 'Customers', value: '156', icon: Users, color: theme.colors.info },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.statsGrid}>
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <View key={index} style={styles.statCard}>
              <View style={[styles.iconContainer, { backgroundColor: stat.color + '20' }]}>
                <Icon size={24} color={stat.color} />
              </View>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          );
        })}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Top Products</Text>
        <View style={styles.listItem}>
          <Text style={styles.listItemName}>Musakhan Roll</Text>
          <Text style={styles.listItemValue}>45 orders</Text>
        </View>
        <View style={styles.listItem}>
          <Text style={styles.listItemName}>Mixed Grill Platter</Text>
          <Text style={styles.listItemValue}>32 orders</Text>
        </View>
        <View style={styles.listItem}>
          <Text style={styles.listItemName}>Hummus with Meat</Text>
          <Text style={styles.listItemValue}>28 orders</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Revenue This Week</Text>
        <View style={styles.revenueCard}>
          <Text style={styles.revenueAmount}>₪8,320</Text>
          <Text style={styles.revenueChange}>+12% from last week</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: theme.spacing.md,
    gap: theme.spacing.md,
  },
  statCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    width: '47%',
    alignItems: 'center',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  statLabel: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  section: {
    backgroundColor: theme.colors.surface,
    margin: theme.spacing.md,
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  listItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  listItemName: {
    fontSize: 14,
    color: theme.colors.text,
  },
  listItemValue: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.primary,
  },
  revenueCard: {
    alignItems: 'center',
    paddingVertical: theme.spacing.lg,
  },
  revenueAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: theme.colors.success,
    marginBottom: theme.spacing.xs,
  },
  revenueChange: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
});
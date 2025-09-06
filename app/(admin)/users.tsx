import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { User as UserIcon, MoreVertical, Mail, UserPlus, Shield, Store, X } from 'lucide-react-native';
import { theme } from '../../constants/theme';
import { useState, useEffect } from 'react';
import { supabase } from '../../constants/supabase';
import { Picker } from '@react-native-picker/picker';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'manager' | 'admin';
  phone?: string;
  created_at: string;
}

export default function AdminUsersScreen() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [inviteModalVisible, setInviteModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'manager' | 'admin'>('manager');
  const [editRole, setEditRole] = useState<'user' | 'manager' | 'admin'>('user');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setUsers(data || []);
    } catch (error) {
      console.error('Error fetching users:', error);
      Alert.alert('Error', 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleInviteManager = async () => {
    if (!inviteEmail) {
      Alert.alert('Error', 'Please enter an email address');
      return;
    }

    setSending(true);
    try {
      // Check if user already exists
      const { data: existingUser } = await supabase
        .from('users')
        .select('*')
        .eq('email', inviteEmail)
        .single();

      if (existingUser) {
        // Update existing user's role
        const { error } = await supabase
          .from('users')
          .update({ role: inviteRole })
          .eq('email', inviteEmail);

        if (error) throw error;
        
        Alert.alert('Success', `User role updated to ${inviteRole}`);
      } else {
        // For new users, we'll need to implement an invitation system
        // For now, we'll just show a message
        Alert.alert(
          'Invitation System', 
          `To invite new ${inviteRole}s, they should register first and then you can update their role. Alternatively, implement an email invitation system.`
        );
      }

      setInviteModalVisible(false);
      setInviteEmail('');
      fetchUsers();
    } catch (error) {
      console.error('Error inviting manager:', error);
      Alert.alert('Error', 'Failed to process invitation');
    } finally {
      setSending(false);
    }
  };

  const handleUpdateRole = async () => {
    if (!selectedUser) return;

    setSending(true);
    try {
      const { error } = await supabase
        .from('users')
        .update({ role: editRole })
        .eq('id', selectedUser.id);

      if (error) throw error;

      Alert.alert('Success', 'User role updated successfully');
      setEditModalVisible(false);
      setSelectedUser(null);
      fetchUsers();
    } catch (error) {
      console.error('Error updating role:', error);
      Alert.alert('Error', 'Failed to update user role');
    } finally {
      setSending(false);
    }
  };

  const openEditModal = (user: User) => {
    setSelectedUser(user);
    setEditRole(user.role);
    setEditModalVisible(true);
  };
  const renderUser = ({ item }: { item: User }) => (
    <View style={styles.userCard}>
      <View style={styles.avatar}>
        {item.role === 'admin' ? (
          <Shield size={24} color={theme.colors.error} />
        ) : item.role === 'manager' ? (
          <Store size={24} color={theme.colors.warning} />
        ) : (
          <UserIcon size={24} color={theme.colors.primary} />
        )}
      </View>
      <View style={styles.userInfo}>
        <Text style={styles.userName}>{item.name || 'No name'}</Text>
        <Text style={styles.userEmail}>{item.email}</Text>
        <View style={styles.userMeta}>
          <Text style={[
            styles.roleBadge,
            item.role === 'manager' && styles.managerBadge,
            item.role === 'admin' && styles.adminBadge
          ]}>
            {item.role}
          </Text>
          {item.phone && (
            <Text style={styles.orderCount}>{item.phone}</Text>
          )}
        </View>
      </View>
      <TouchableOpacity 
        style={styles.menuButton}
        onPress={() => openEditModal(item)}
      >
        <MoreVertical size={20} color={theme.colors.textSecondary} />
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.inviteButton}
          onPress={() => setInviteModalVisible(true)}
        >
          <UserPlus size={20} color="#fff" />
          <Text style={styles.inviteButtonText}>Invite Manager/Admin</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={users}
        renderItem={renderUser}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No users found</Text>
          </View>
        }
      />

      {/* Invite Modal */}
      <Modal
        visible={inviteModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setInviteModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Invite Manager or Admin</Text>
              <TouchableOpacity onPress={() => setInviteModalVisible(false)}>
                <X size={24} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalDescription}>
              Enter the email of an existing user to upgrade their role, or invite a new user.
            </Text>

            <View style={styles.inputContainer}>
              <Mail size={20} color={theme.colors.textSecondary} />
              <TextInput
                style={styles.input}
                placeholder="Email address"
                value={inviteEmail}
                onChangeText={setInviteEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.pickerContainer}>
              <Text style={styles.pickerLabel}>Role:</Text>
              <View style={styles.pickerWrapper}>
                <Picker
                  selectedValue={inviteRole}
                  onValueChange={setInviteRole}
                >
                  <Picker.Item label="Manager" value="manager" />
                  <Picker.Item label="Admin" value="admin" />
                </Picker>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.modalButton, sending && styles.buttonDisabled]}
              onPress={handleInviteManager}
              disabled={sending}
            >
              {sending ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.modalButtonText}>Send Invitation</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Edit Role Modal */}
      <Modal
        visible={editModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Update User Role</Text>
              <TouchableOpacity onPress={() => setEditModalVisible(false)}>
                <X size={24} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            </View>

            {selectedUser && (
              <>
                <Text style={styles.modalDescription}>
                  Update role for {selectedUser.name || selectedUser.email}
                </Text>

                <View style={styles.pickerContainer}>
                  <Text style={styles.pickerLabel}>Role:</Text>
                  <View style={styles.pickerWrapper}>
                    <Picker
                      selectedValue={editRole}
                      onValueChange={setEditRole}
                    >
                      <Picker.Item label="User" value="user" />
                      <Picker.Item label="Manager" value="manager" />
                      <Picker.Item label="Admin" value="admin" />
                    </Picker>
                  </View>
                </View>

                <TouchableOpacity
                  style={[styles.modalButton, sending && styles.buttonDisabled]}
                  onPress={handleUpdateRole}
                  disabled={sending}
                >
                  {sending ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.modalButtonText}>Update Role</Text>
                  )}
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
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
  userCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    flexDirection: 'row',
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    alignItems: 'center',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userInfo: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
  },
  userEmail: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  userMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.xs,
  },
  roleBadge: {
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.sm,
    backgroundColor: theme.colors.primary + '20',
    color: theme.colors.primary,
    textTransform: 'capitalize',
  },
  managerBadge: {
    backgroundColor: theme.colors.warning + '20',
    color: theme.colors.warning,
  },
  adminBadge: {
    backgroundColor: theme.colors.error + '20',
    color: theme.colors.error,
  },
  orderCount: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  menuButton: {
    padding: theme.spacing.xs,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    padding: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  inviteButton: {
    backgroundColor: theme.colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    gap: theme.spacing.sm,
  },
  inviteButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyState: {
    padding: theme.spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    color: theme.colors.textSecondary,
    fontSize: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: theme.colors.background,
    borderTopLeftRadius: theme.borderRadius.xl,
    borderTopRightRadius: theme.borderRadius.xl,
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.colors.text,
  },
  modalDescription: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.lg,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    paddingHorizontal: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: theme.spacing.md,
  },
  input: {
    flex: 1,
    paddingVertical: theme.spacing.md,
    paddingLeft: theme.spacing.sm,
    fontSize: 16,
    color: theme.colors.text,
  },
  pickerContainer: {
    gap: theme.spacing.xs,
    marginBottom: theme.spacing.lg,
  },
  pickerLabel: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginLeft: theme.spacing.xs,
  },
  pickerWrapper: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: 'hidden',
  },
  modalButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});
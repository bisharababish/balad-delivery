import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ArrowLeft, Users, Store, Shield } from 'lucide-react-native';
import { theme } from '../constants/theme';

export default function RoleInfoScreen() {
    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <ArrowLeft size={24} color={theme.colors.text} />
                </TouchableOpacity>
                <Text style={styles.title}>Account Roles</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.section}>
                    <View style={styles.roleCard}>
                        <Users size={32} color={theme.colors.primary} />
                        <Text style={styles.roleTitle}>User Account</Text>
                        <Text style={styles.roleDescription}>
                            Regular users can browse restaurants, place orders, and track deliveries.
                        </Text>
                        <Text style={styles.roleHow}>
                            How to register: Simply sign up with the regular registration form.
                        </Text>
                    </View>

                    <View style={styles.roleCard}>
                        <Store size={32} color={theme.colors.success} />
                        <Text style={styles.roleTitle}>Manager Account</Text>
                        <Text style={styles.roleDescription}>
                            Restaurant/shop managers can add products, set prices, manage orders, and view analytics.
                        </Text>
                        <Text style={styles.roleHow}>
                            How to register:
                            {'\n'}• Add [MGR] or [MANAGER] before your name
                            {'\n'}• OR use an email ending with @manager.com
                            {'\n'}• OR use an email containing .manager@
                        </Text>
                        <Text style={styles.example}>
                            Examples:
                            {'\n'}• Name: [MGR] John Doe
                            {'\n'}• Email: john@manager.com
                            {'\n'}• Email: john.manager@gmail.com
                        </Text>
                    </View>

                    <View style={styles.roleCard}>
                        <Shield size={32} color={theme.colors.error} />
                        <Text style={styles.roleTitle}>Admin Account</Text>
                        <Text style={styles.roleDescription}>
                            Admins have full system access, can manage all restaurants, users, and system settings.
                        </Text>
                        <Text style={styles.roleHow}>
                            How to get admin access: Admin accounts are created manually through the Supabase dashboard by updating the role field in the profiles table.
                        </Text>
                    </View>
                </View>

                <View style={styles.note}>
                    <Text style={styles.noteTitle}>📝 Important Notes:</Text>
                    <Text style={styles.noteText}>
                        • Manager detection happens automatically during registration
                        {'\n'}• The [MGR] prefix will be removed from your display name
                        {'\n'}• Admin accounts require manual database access for security
                        {'\n'}• Contact system administrator for admin access
                    </Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: theme.spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.border,
    },
    backButton: {
        marginRight: theme.spacing.md,
    },
    title: {
        fontSize: 20,
        fontWeight: '600',
        color: theme.colors.text,
    },
    content: {
        padding: theme.spacing.lg,
    },
    section: {
        gap: theme.spacing.lg,
    },
    roleCard: {
        backgroundColor: theme.colors.surface,
        padding: theme.spacing.lg,
        borderRadius: theme.borderRadius.lg,
        borderWidth: 1,
        borderColor: theme.colors.border,
        gap: theme.spacing.sm,
    },
    roleTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: theme.colors.text,
        marginTop: theme.spacing.xs,
    },
    roleDescription: {
        fontSize: 14,
        color: theme.colors.textSecondary,
        lineHeight: 20,
    },
    roleHow: {
        fontSize: 14,
        color: theme.colors.text,
        marginTop: theme.spacing.xs,
        lineHeight: 20,
    },
    example: {
        fontSize: 13,
        color: theme.colors.textSecondary,
        fontStyle: 'italic',
        backgroundColor: theme.colors.background,
        padding: theme.spacing.sm,
        borderRadius: theme.borderRadius.sm,
        marginTop: theme.spacing.xs,
    },
    note: {
        backgroundColor: theme.colors.warning + '20',
        padding: theme.spacing.md,
        borderRadius: theme.borderRadius.lg,
        marginTop: theme.spacing.xl,
        borderWidth: 1,
        borderColor: theme.colors.warning,
    },
    noteTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: theme.colors.text,
        marginBottom: theme.spacing.xs,
    },
    noteText: {
        fontSize: 14,
        color: theme.colors.text,
        lineHeight: 20,
    },
});
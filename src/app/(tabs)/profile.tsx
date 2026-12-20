import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../../context/AuthContext';

export default function ProfileScreen() {
  const { session, signOut } = useAuth();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const email = session?.user.email ?? '';
  const username = email.split('@')[0] || 'Athlete';

  async function handleLogout() {
    setLoading(true);
    setError('');

    try {
      await signOut();
    } catch (err: any) {
      setError(err.message || 'Logout failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.brand}>LIFTING LOG</Text>
      <Text style={styles.title}>Profile</Text>

      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Ionicons
            name="person-outline"
            size={44}
            color="#40362D"
          />
        </View>

        <Text style={styles.username}>{username}</Text>
        <Text style={styles.email}>{email}</Text>
      </View>

      <Text style={styles.sectionTitle}>
        Account information
      </Text>

      <View style={styles.infoCard}>
        <Ionicons
          name="mail-outline"
          size={24}
          color="#40362D"
        />

        <View style={{ flex: 1 }}>
          <Text style={styles.label}>Email address</Text>
          <Text style={styles.value}>{email}</Text>
        </View>
      </View>

      <View style={styles.infoCard}>
        <Ionicons
          name="shield-checkmark-outline"
          size={24}
          color="#40362D"
        />

        <View style={{ flex: 1 }}>
          <Text style={styles.label}>Account status</Text>
          <Text style={styles.value}>Active</Text>
        </View>
      </View>

      {!!error && (
        <Text style={styles.error}>{error}</Text>
      )}

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={handleLogout}
        disabled={loading}
      >
        <Ionicons
          name="log-out-outline"
          size={22}
          color="#FFFFFF"
        />

        <Text style={styles.logoutText}>
          {loading ? 'Logging out...' : 'Log Out'}
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F0E8',
    padding: 22,
  },
  brand: {
    fontSize: 12,
    letterSpacing: 3,
    fontWeight: '700',
    color: '#82776A',
    marginTop: 20,
    marginBottom: 8,
  },
  title: {
    fontSize: 34,
    fontWeight: '700',
    color: '#40362D',
    marginBottom: 24,
  },
  profileCard: {
    backgroundColor: '#40362D',
    borderRadius: 24,
    padding: 30,
    alignItems: 'center',
    marginBottom: 28,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#F5F0E8',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  username: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  email: {
    fontSize: 14,
    color: '#DED5C8',
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#40362D',
    marginBottom: 16,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DED5C8',
    padding: 18,
    marginBottom: 12,
  },
  label: {
    fontSize: 12,
    color: '#82776A',
    marginBottom: 4,
  },
  value: {
    fontSize: 15,
    fontWeight: '600',
    color: '#40362D',
  },
  logoutButton: {
    backgroundColor: '#40362D',
    borderRadius: 14,
    padding: 17,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    marginTop: 24,
  },
  logoutText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  error: {
    color: '#A65B50',
    marginTop: 12,
  },
});
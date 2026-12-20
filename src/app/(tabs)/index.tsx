import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';

export default function HomeScreen() {
  const router = useRouter();
  const { session } = useAuth();

  const username =
    session?.user.email?.split('@')[0] || 'Athlete';

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.brand}>LIFTING LOG</Text>

        <Text style={styles.title}>
          Welcome, {username}
        </Text>

        <Text style={styles.subtitle}>
          Become stronger, one workout at a time.
        </Text>

        <View style={styles.hero}>
          <Ionicons
            name="barbell-outline"
            size={48}
            color="#F5F0E8"
          />

          <Text style={styles.heroTitle}>
            Ready to lift?
          </Text>

          <Text style={styles.heroText}>
            Track your exercises, weights, sets and
            repetitions.
          </Text>

          <TouchableOpacity
            style={styles.button}
            onPress={() => router.push('/workouts')}
          >
            <Text style={styles.buttonText}>
              Log a workout
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>
          Your fitness journey
        </Text>

        <View style={styles.card}>
          <Ionicons
            name="trending-up-outline"
            size={28}
            color="#40362D"
          />
          <Text style={styles.cardTitle}>
            Track your progress
          </Text>
          <Text style={styles.cardText}>
            Keep a record of every exercise and build
            better training habits.
          </Text>
        </View>

        <View style={styles.card}>
          <Ionicons
            name="calendar-outline"
            size={28}
            color="#40362D"
          />
          <Text style={styles.cardTitle}>
            Stay consistent
          </Text>
          <Text style={styles.cardText}>
            Small improvements lead to big results.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F0E8',
  },
  content: {
    padding: 24,
    paddingBottom: 40,
  },
  brand: {
    fontSize: 12,
    letterSpacing: 4,
    color: '#82776A',
    fontWeight: '700',
    marginBottom: 24,
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#40362D',
  },
  subtitle: {
    fontSize: 14,
    color: '#82776A',
    marginTop: 8,
    marginBottom: 28,
  },
  hero: {
    backgroundColor: '#40362D',
    borderRadius: 24,
    padding: 25,
    marginBottom: 30,
  },
  heroTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 18,
  },
  heroText: {
    color: '#DED5C8',
    fontSize: 15,
    lineHeight: 23,
    marginTop: 10,
  },
  button: {
    backgroundColor: '#F5F0E8',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 24,
  },
  buttonText: {
    color: '#40362D',
    fontWeight: 'bold',
    fontSize: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#40362D',
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 20,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#DED5C8',
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#40362D',
    marginTop: 12,
  },
  cardText: {
    fontSize: 14,
    color: '#82776A',
    marginTop: 6,
    lineHeight: 21,
  },
});
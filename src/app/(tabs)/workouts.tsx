import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useWorkouts } from '../../hooks/useWorkouts';
import { Workout } from '../../types/workout';

export default function WorkoutsScreen() {
  const {
    workouts,
    loading,
    error,
    loadWorkouts,
    addWorkout,
    updateWorkout,
    deleteWorkout,
  } = useWorkouts();

  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [exercise, setExercise] = useState('');
  const [weight, setWeight] = useState('');
  const [sets, setSets] = useState('');
  const [reps, setReps] = useState('');

  const [formError, setFormError] = useState('');
  const [actionError, setActionError] = useState('');
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const totalVolume = workouts.reduce(
    (total, item) => total + item.weight * item.sets * item.reps,
    0
  );

  function openAddModal() {
    setEditingId(null);
    setExercise('');
    setWeight('');
    setSets('');
    setReps('');
    setFormError('');
    setModalVisible(true);
  }

  function openEditModal(item: Workout) {
    setEditingId(item.id);
    setExercise(item.exercise);
    setWeight(String(item.weight));
    setSets(String(item.sets));
    setReps(String(item.reps));
    setFormError('');
    setModalVisible(true);
  }

  async function handleRefresh() {
    setRefreshing(true);
    try {
      await loadWorkouts();
    } finally {
      setRefreshing(false);
    }
  }

  async function handleSave() {
    setFormError('');

    if (
      !exercise.trim() ||
      !weight.trim() ||
      !sets.trim() ||
      !reps.trim()
    ) {
      setFormError('Please fill in all fields.');
      return;
    }

    const w = Number(weight);
    const s = Number(sets);
    const r = Number(reps);

    if (
      !Number.isFinite(w) ||
      w < 0 ||
      !Number.isInteger(s) ||
      s <= 0 ||
      !Number.isInteger(r) ||
      r <= 0
    ) {
      setFormError('Please enter valid numbers.');
      return;
    }

    const workout = {
      exercise: exercise.trim(),
      weight: w,
      sets: s,
      reps: r,
    };

    setSaving(true);

    try {
      if (editingId) {
        await updateWorkout(editingId, workout);
      } else {
        await addWorkout(workout);
      }

      setModalVisible(false);
    } catch (err: any) {
      setFormError(err.message || 'Something went wrong.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deletingId) return;

    setSaving(true);
    setActionError('');

    try {
      await deleteWorkout(deletingId);
      setDeletingId(null);
    } catch (err: any) {
      setActionError(err.message || 'Could not delete workout.');
      setDeletingId(null);
    } finally {
      setSaving(false);
    }
  }

  function renderWorkout({ item }: { item: Workout }) {
    return (
      <View style={styles.workoutCard}>
        <View style={styles.workoutHeader}>
          <View style={styles.exerciseIcon}>
            <Ionicons
              name="barbell-outline"
              size={24}
              color="#40362D"
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.exerciseName}>
              {item.exercise}
            </Text>

            <Text style={styles.date}>
              {new Date(item.created_at).toLocaleDateString()}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => openEditModal(item)}
          >
            <Ionicons
              name="create-outline"
              size={22}
              color="#40362D"
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => setDeletingId(item.id)}
          >
            <Ionicons
              name="trash-outline"
              size={22}
              color="#A65B50"
            />
          </TouchableOpacity>
        </View>

        <View style={styles.details}>
          <View style={styles.detailItem}>
            <Text style={styles.detailValue}>
              {item.weight} kg
            </Text>
            <Text style={styles.detailLabel}>Weight</Text>
          </View>

          <View style={styles.detailItem}>
            <Text style={styles.detailValue}>
              {item.sets}
            </Text>
            <Text style={styles.detailLabel}>Sets</Text>
          </View>

          <View style={styles.detailItem}>
            <Text style={styles.detailValue}>
              {item.reps}
            </Text>
            <Text style={styles.detailLabel}>Reps</Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.brand}>LIFTING LOG</Text>
          <Text style={styles.title}>Workouts</Text>
          <Text style={styles.subtitle}>
            Every rep counts.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.addButton}
          onPress={openAddModal}
        >
          <Ionicons name="add" size={28} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <View style={styles.stats}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>
            {workouts.length}
          </Text>
          <Text style={styles.statLabel}>Exercises</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statValue}>
            {totalVolume.toLocaleString()} kg
          </Text>
          <Text style={styles.statLabel}>Total volume</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Workout history</Text>

      {!!error && (
        <Text style={styles.error}>{error}</Text>
      )}

      {!!actionError && (
        <Text style={styles.error}>{actionError}</Text>
      )}

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#40362D"
          style={{ marginTop: 40 }}
        />
      ) : (
        <FlatList
          data={workouts}
          keyExtractor={(item) => item.id}
          renderItem={renderWorkout}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 30 }}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons
                name="barbell-outline"
                size={48}
                color="#998F83"
              />

              <Text style={styles.emptyTitle}>
                No workouts yet
              </Text>

              <Text style={styles.subtitle}>
                Add your first exercise to get started.
              </Text>

              <TouchableOpacity
                style={styles.primaryButton}
                onPress={openAddModal}
              >
                <Text style={styles.buttonText}>
                  Add Workout
                </Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!saving) setModalVisible(false);
        }}
      >
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <ScrollView keyboardShouldPersistTaps="handled">
              <Text style={styles.modalTitle}>
                {editingId ? 'Edit Workout' : 'Add Workout'}
              </Text>

              <Text style={styles.label}>Exercise</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Bench Press"
                placeholderTextColor="#998F83"
                value={exercise}
                onChangeText={setExercise}
              />

              <Text style={styles.label}>Weight (kg)</Text>
              <TextInput
                style={styles.input}
                placeholder="40"
                placeholderTextColor="#998F83"
                keyboardType="decimal-pad"
                value={weight}
                onChangeText={setWeight}
              />

              <Text style={styles.label}>Sets</Text>
              <TextInput
                style={styles.input}
                placeholder="3"
                placeholderTextColor="#998F83"
                keyboardType="number-pad"
                value={sets}
                onChangeText={setSets}
              />

              <Text style={styles.label}>Reps</Text>
              <TextInput
                style={styles.input}
                placeholder="12"
                placeholderTextColor="#998F83"
                keyboardType="number-pad"
                value={reps}
                onChangeText={setReps}
              />

              {!!formError && (
                <Text style={styles.error}>{formError}</Text>
              )}

              <TouchableOpacity
                style={styles.primaryButton}
                onPress={handleSave}
                disabled={saving}
              >
                <Text style={styles.buttonText}>
                  {saving ? 'Saving...' : 'Save Workout'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setModalVisible(false)}
                disabled={saving}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal
        visible={deletingId !== null}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!saving) setDeletingId(null);
        }}
      >
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>
              Delete Workout?
            </Text>

            <Text style={styles.subtitle}>
              This action cannot be undone.
            </Text>

            <TouchableOpacity
              style={styles.deleteButton}
              onPress={handleDelete}
              disabled={saving}
            >
              <Text style={styles.buttonText}>
                {saving ? 'Deleting...' : 'Delete'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setDeletingId(null)}
              disabled={saving}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F0E8',
    paddingHorizontal: 22,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 24,
  },
  brand: {
    fontSize: 12,
    letterSpacing: 3,
    fontWeight: '700',
    color: '#82776A',
    marginBottom: 8,
  },
  title: {
    fontSize: 34,
    fontWeight: '700',
    color: '#40362D',
  },
  subtitle: {
    fontSize: 14,
    color: '#82776A',
    marginTop: 6,
  },
  addButton: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#40362D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stats: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 28,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#40362D',
    borderRadius: 18,
    padding: 18,
  },
  statValue: {
    fontSize: 23,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  statLabel: {
    fontSize: 12,
    color: '#DED5C8',
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#40362D',
    marginBottom: 16,
  },
  workoutCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#DED5C8',
  },
  workoutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  exerciseIcon: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: '#F5F0E8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  exerciseName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#40362D',
  },
  date: {
    fontSize: 12,
    color: '#998F83',
    marginTop: 4,
  },
  iconButton: {
    padding: 4,
  },
  details: {
    flexDirection: 'row',
    marginTop: 18,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#DED5C8',
  },
  detailItem: {
    flex: 1,
    alignItems: 'center',
  },
  detailValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#40362D',
  },
  detailLabel: {
    fontSize: 12,
    color: '#82776A',
    marginTop: 4,
  },
  empty: {
    alignItems: 'center',
    padding: 30,
    marginTop: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#40362D',
    marginTop: 16,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 22,
  },
  modal: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    width: '100%',
    maxWidth: 450,
    maxHeight: '90%',
  },
  modalTitle: {
    fontSize: 25,
    fontWeight: '700',
    color: '#40362D',
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#40362D',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F5F0E8',
    borderWidth: 1,
    borderColor: '#DED5C8',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: '#40362D',
    marginBottom: 16,
  },
  primaryButton: {
    backgroundColor: '#40362D',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 16,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  cancelButton: {
    padding: 14,
    alignItems: 'center',
  },
  cancelText: {
    color: '#82776A',
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: '#A65B50',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  error: {
    color: '#A65B50',
    fontSize: 14,
    marginBottom: 12,
  },
});
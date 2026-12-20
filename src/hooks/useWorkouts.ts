import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { Workout, WorkoutInput } from '../types/workout';

export function useWorkouts() {
  const { session } = useAuth();
  const userId = session?.user.id;

  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadWorkouts = useCallback(async () => {
    if (!userId) {
      setWorkouts([]);
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('workouts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setWorkouts(data ?? []);
      setError('');
    }

    setLoading(false);
  }, [userId]);

  useEffect(() => {
    if (!userId) {
      setWorkouts([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    loadWorkouts();

    const channel = supabase
      .channel(`workouts-${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'workouts',
        },
        () => {
          loadWorkouts();
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          loadWorkouts();
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, loadWorkouts]);

  async function addWorkout(workout: WorkoutInput) {
    if (!userId) {
      throw new Error('You must be logged in.');
    }

    const { error } = await supabase
      .from('workouts')
      .insert({
        ...workout,
        user_id: userId,
      });

    if (error) throw error;

    await loadWorkouts();
  }

  async function updateWorkout(
    id: string,
    workout: WorkoutInput
  ) {
    if (!userId) {
      throw new Error('You must be logged in.');
    }

    const { error } = await supabase
      .from('workouts')
      .update(workout)
      .eq('id', id)
      .eq('user_id', userId);

    if (error) throw error;

    await loadWorkouts();
  }

  async function deleteWorkout(id: string) {
    if (!userId) {
      throw new Error('You must be logged in.');
    }

    const { error } = await supabase
      .from('workouts')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) throw error;

    await loadWorkouts();
  }

  return {
    workouts,
    loading,
    error,
    loadWorkouts,
    addWorkout,
    updateWorkout,
    deleteWorkout,
  };
}

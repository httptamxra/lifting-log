export type Workout = {
  id: string;
  user_id: string;
  exercise: string;
  weight: number;
  sets: number;
  reps: number;
  created_at: string;
};

export type WorkoutInput = {
  exercise: string;
  weight: number;
  sets: number;
  reps: number;
};
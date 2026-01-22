export type MuscleGroup = 
  | 'Chest' 
  | 'Back' 
  | 'Quads' 
  | 'Hamstrings' 
  | 'Calves'
  | 'Glutes'
  | 'Biceps' 
  | 'Triceps' 
  | 'Shoulders' 
  | 'Traps'
  | 'Abs' 
  | 'Obliques'
  | 'Forearms'
  | 'Cardio';

export interface Exercise {
  id: string;
  name: string;
  muscleGroups: MuscleGroup[];
  calorieFactor: number; 
  isCardio: boolean;
  isCustom?: boolean;
}

export interface ExerciseLog {
  id: string;
  exerciseId: string;
  date: string;
  weight: number;
  reps: number;
  duration?: number; 
  score?: number; 
}

export interface WorkoutItem {
  id: string;
  exercise: Exercise;
  sets: number;
  reps: number;
  weight: number;
}

export interface SavedWorkout {
  id: string;
  name: string;
  items: WorkoutItem[];
  dateCreated: string;
}

export type Theme = 'default' | 'monochrome' | 'miami' | 'analog' | 'forest' | 'red';

export interface UserSettings {
  weight: number; // lbs
  height: number; // cm
  unit: 'imperial' | 'metric';
  theme: Theme;
}

export interface MuscleIntensity {
  [key: string]: number; // 0 to 1 intensity
}

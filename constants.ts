import { Exercise, MuscleGroup } from './types';

// Updated with compound movements
export const INITIAL_EXERCISES: Exercise[] = [
  { id: '1', name: 'Bench Press', muscleGroups: ['Chest', 'Triceps', 'Shoulders'], calorieFactor: 0.15, isCardio: false },
  { id: '2', name: 'Barbell Squat', muscleGroups: ['Quads', 'Glutes', 'Hamstrings', 'Back'], calorieFactor: 0.25, isCardio: false },
  { id: '3', name: 'Deadlift', muscleGroups: ['Back', 'Hamstrings', 'Glutes', 'Forearms', 'Traps'], calorieFactor: 0.28, isCardio: false },
  { id: '4', name: 'Overhead Press', muscleGroups: ['Shoulders', 'Triceps', 'Traps'], calorieFactor: 0.18, isCardio: false },
  { id: '5', name: 'Pull Up', muscleGroups: ['Back', 'Biceps', 'Forearms'], calorieFactor: 0.2, isCardio: false },
  { id: '6', name: 'Dumbbell Curl', muscleGroups: ['Biceps', 'Forearms'], calorieFactor: 0.08, isCardio: false },
  { id: '7', name: 'Tricep Extension', muscleGroups: ['Triceps'], calorieFactor: 0.08, isCardio: false },
  { id: '8', name: 'Leg Press', muscleGroups: ['Quads', 'Glutes'], calorieFactor: 0.2, isCardio: false },
  { id: '9', name: 'Treadmill Run', muscleGroups: ['Cardio', 'Quads', 'Calves'], calorieFactor: 11.0, isCardio: true },
  { id: '10', name: 'Crunches', muscleGroups: ['Abs'], calorieFactor: 0.05, isCardio: false },
  { id: '11', name: 'Calf Raises', muscleGroups: ['Calves'], calorieFactor: 0.06, isCardio: false },
  { id: '12', name: 'Hamstring Curl', muscleGroups: ['Hamstrings'], calorieFactor: 0.1, isCardio: false },
  { id: '13', name: 'Shrugs', muscleGroups: ['Traps'], calorieFactor: 0.1, isCardio: false },
  { id: '14', name: 'Row Machine', muscleGroups: ['Cardio', 'Back', 'Biceps'], calorieFactor: 7.0, isCardio: true },
  { id: '15', name: 'Face Pulls', muscleGroups: ['Shoulders', 'Traps'], calorieFactor: 0.1, isCardio: false },
  { id: '16', name: 'Dips', muscleGroups: ['Triceps', 'Chest', 'Shoulders'], calorieFactor: 0.12, isCardio: false },
  { id: '17', name: 'Russian Twists', muscleGroups: ['Abs', 'Obliques'], calorieFactor: 0.08, isCardio: false },
];

export const MUSCLE_COLORS: Record<MuscleGroup, string> = {
  Chest: '#ef4444',     // Red
  Back: '#a855f7',      // Purple
  Quads: '#eab308',     // Yellow
  Hamstrings: '#d97706',// Dark Yellow
  Glutes: '#d946ef',    // Magenta
  Calves: '#fbbf24',    // Amber
  Biceps: '#3b82f6',    // Blue
  Triceps: '#60a5fa',   // Light Blue
  Shoulders: '#f97316', // Orange
  Traps: '#ff5f1f',     // Safety Orange
  Abs: '#22c55e',       // Green
  Obliques: '#16a34a',  // Dark Green
  Forearms: '#93c5fd',  // Pale Blue
  Cardio: '#06b6d4',    // Cyan
};

export const BODY_PATHS = {
  // FRONT VIEW
  front: {
    head: "M100 20 Q115 20 115 35 Q115 55 100 60 Q85 55 85 35 Q85 20 100 20",
    traps: "M85 65 L115 65 L135 75 L65 75 Z",
    shoulders: "M65 75 L135 75 L145 90 L135 105 L65 105 L55 90 Z",
    chest: "M70 90 L130 90 L125 125 L75 125 Z",
    biceps: "M55 105 L65 105 L70 140 L50 140 Z M145 105 L135 105 L130 140 L150 140 Z",
    forearms: "M50 140 L70 140 L65 180 L55 180 Z M130 140 L150 140 L145 180 L135 180 Z",
    abs: "M75 125 L125 125 L120 160 L80 160 Z",
    obliques: "M65 115 L75 115 L80 160 L70 150 Z M135 115 L125 115 L120 160 L130 150 Z",
    quads: "M75 160 L125 160 L120 240 L80 240 Z",
    calves: "M80 240 L120 240 L115 310 L85 310 Z",
  },
  // BACK VIEW
  back: {
    head: "M100 20 Q115 20 115 35 Q115 55 100 60 Q85 55 85 35 Q85 20 100 20",
    traps: "M100 60 L125 65 L135 80 L100 95 L65 80 L75 65 Z",
    shoulders: "M65 80 L135 80 L145 95 L135 110 L65 110 L55 95 Z",
    back: "M75 110 L125 110 L115 160 L85 160 Z", // Lats/Main back
    triceps: "M55 95 L65 95 L70 135 L50 135 Z M145 95 L135 95 L130 135 L150 135 Z",
    forearms: "M50 135 L70 135 L65 175 L55 175 Z M130 135 L150 135 L145 175 L135 175 Z",
    glutes: "M75 160 L125 160 L125 195 L75 195 Z",
    hamstrings: "M75 195 L125 195 L120 240 L80 240 Z",
    calves: "M80 240 L120 240 L115 310 L85 310 Z",
  },
  // SIDE VIEW (Facing Right)
  side: {
    head: "M90 20 Q110 20 110 40 Q110 60 90 60 Q80 60 80 40 Q80 20 90 20",
    shoulders: "M85 65 L105 65 L110 85 L90 85 Z",
    chest: "M110 70 L115 90 L100 90 Z", // Pec profile
    back: "M80 70 L90 130 L75 130 Z", // Lat profile
    biceps: "M100 85 L115 85 L110 120 L95 120 Z", // Arm profile
    triceps: "M85 85 L100 85 L95 120 L80 120 Z",
    abs: "M100 100 L110 100 L105 150 L95 150 Z",
    glutes: "M70 150 L95 150 L90 190 L65 180 Z",
    quads: "M95 150 L115 150 L110 230 L100 230 Z",
    hamstrings: "M75 190 L95 190 L90 230 L80 230 Z",
    calves: "M85 230 L105 230 L100 300 L90 300 Z",
  }
};

export const PATH_MAPPING: Record<MuscleGroup, string[]> = {
  Chest: ['chest'],
  Shoulders: ['shoulders'],
  Traps: ['traps'],
  Back: ['back'],
  Abs: ['abs'],
  Obliques: ['obliques'],
  Biceps: ['biceps'],
  Triceps: ['triceps'],
  Forearms: ['forearms'],
  Quads: ['quads'],
  Hamstrings: ['hamstrings'],
  Glutes: ['glutes'],
  Calves: ['calves'],
  Cardio: ['head', 'chest', 'quads'],
};

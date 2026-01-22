import React, { useState, useEffect, useMemo } from 'react';
import { Terminal, Activity, Settings, Plus, Trash2, ArrowLeft, BarChart2, Save, X, RotateCcw, Download, Eye, Layers, Palette } from 'lucide-react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { INITIAL_EXERCISES, MUSCLE_COLORS } from './constants';
import { Exercise, ExerciseLog, MuscleGroup, SavedWorkout, UserSettings, WorkoutItem, Theme } from './types';
import { RetroCard, NeonButton, TerminalInput, RadarScanner } from './components/RetroComponents';
import { MuscleMap } from './components/MuscleMap';
import { getGeminiScore } from './services/geminiService';

enum Page {
  TRACKER = 'TRACKER',
  DESIGNER = 'DESIGNER',
  SETTINGS = 'SETTINGS'
}

export default function App() {
  // --- STATE ---
  const [currentPage, setCurrentPage] = useState<Page>(Page.TRACKER);
  const [userSettings, setUserSettings] = useState<UserSettings>({ 
    weight: 180, 
    height: 180, 
    unit: 'imperial', 
    theme: 'default' 
  });
  const [logs, setLogs] = useState<ExerciseLog[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>(INITIAL_EXERCISES);
  const [currentWorkout, setCurrentWorkout] = useState<WorkoutItem[]>([]);
  const [savedWorkouts, setSavedWorkouts] = useState<SavedWorkout[]>([]);
  
  // Designer View State
  const [designerView, setDesignerView] = useState<'front' | 'back' | 'side'>('front');
  const [muscleFilter, setMuscleFilter] = useState<MuscleGroup | null>(null);

  // Modal State
  const [selectedExerciseForLog, setSelectedExerciseForLog] = useState<Exercise | null>(null);
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [graphModalOpen, setGraphModalOpen] = useState(false);
  const [exerciseSelectorOpen, setExerciseSelectorOpen] = useState(false);
  const [createExerciseOpen, setCreateExerciseOpen] = useState(false);
  const [saveWorkoutModalOpen, setSaveWorkoutModalOpen] = useState(false);
  const [workoutNameInput, setWorkoutNameInput] = useState('');

  // Custom Exercise State
  const [newExerciseName, setNewExerciseName] = useState('');
  const [newExerciseMuscles, setNewExerciseMuscles] = useState<MuscleGroup[]>(['Chest']);
  const [newExerciseIsCardio, setNewExerciseIsCardio] = useState(false);
  
  // Log Inputs
  const [logWeight, setLogWeight] = useState('');
  const [logReps, setLogReps] = useState('');
  const [logDuration, setLogDuration] = useState('');

  // --- DERIVED DATA ---
  
  // Apply Theme Class
  useEffect(() => {
    const root = document.getElementById('app-wrapper');
    if (root) {
      root.className = `h-screen w-screen font-mono selection:bg-neon-pink selection:text-white overflow-hidden flex flex-col theme-${userSettings.theme}`;
    }
  }, [userSettings.theme]);
  
  // Muscle Intensity for Designer
  const designerIntensity = useMemo(() => {
    const intensity: Record<string, number> = {};
    currentWorkout.forEach(item => {
      const groups = item.exercise.muscleGroups;
      const volume = item.sets * item.reps;
      
      groups.forEach(group => {
         intensity[group] = Math.min(1, (intensity[group] || 0) + (volume * 0.015));
      });
    });
    return intensity as Record<MuscleGroup, number>;
  }, [currentWorkout]);

  // Peak Data for Tracker
  const exerciseStats = useMemo(() => {
    return exercises.map(ex => {
      const exLogs = logs.filter(l => l.exerciseId === ex.id);
      const peakWeight = Math.max(0, ...exLogs.map(l => l.weight || 0));
      const bestScore = Math.max(0, ...exLogs.map(l => l.score || 0));
      const primaryMuscle = ex.muscleGroups[0];
      return { ...ex, peakWeight, bestScore, primaryMuscle };
    });
  }, [logs, exercises]);

  // Filtered Exercises in Selector
  const filteredExercises = useMemo(() => {
    if (!muscleFilter) return exercises;
    return exercises.filter(ex => ex.muscleGroups.includes(muscleFilter));
  }, [exercises, muscleFilter]);

  // --- HANDLERS ---

  const handleCreateExercise = () => {
    if (!newExerciseName) return;
    const newEx: Exercise = {
      id: `custom-${Date.now()}`,
      name: newExerciseName.toUpperCase(),
      muscleGroups: newExerciseMuscles,
      isCardio: newExerciseIsCardio,
      calorieFactor: newExerciseIsCardio ? 8 : 0.1, 
      isCustom: true
    };
    setExercises(prev => [...prev, newEx]);
    setCreateExerciseOpen(false);
    setNewExerciseName('');
    setNewExerciseMuscles(['Chest']);
  };

  const handleSaveWorkout = () => {
    if (!workoutNameInput) return;
    const newWorkout: SavedWorkout = {
      id: Date.now().toString(),
      name: workoutNameInput.toUpperCase(),
      items: currentWorkout,
      dateCreated: new Date().toISOString()
    };
    setSavedWorkouts(prev => [...prev, newWorkout]);
    setSaveWorkoutModalOpen(false);
    setWorkoutNameInput('');
  };

  const loadWorkout = (workout: SavedWorkout) => {
    setCurrentWorkout(workout.items);
    setCurrentPage(Page.DESIGNER);
  };

  const handleSaveLog = async () => {
    if (!selectedExerciseForLog) return;
    
    const weightVal = parseFloat(logWeight) || 0;
    const repsVal = parseFloat(logReps) || 0;
    const durationVal = parseFloat(logDuration) || 0;

    const grading = await getGeminiScore(
      selectedExerciseForLog,
      weightVal,
      repsVal,
      userSettings.weight,
      userSettings.height,
      selectedExerciseForLog.isCardio,
      durationVal
    );

    const newLog: ExerciseLog = {
      id: Date.now().toString(),
      exerciseId: selectedExerciseForLog.id,
      date: new Date().toISOString().split('T')[0],
      weight: weightVal,
      reps: repsVal,
      duration: durationVal,
      score: grading.score
    };

    setLogs(prev => [...prev, newLog]);
    setLogModalOpen(false);
    setLogWeight('');
    setLogReps('');
    setLogDuration('');
    
    alert(`TACTICAL ANALYSIS: ${grading.comment}\nSCORE: ${grading.score}/10`);
  };

  const addToWorkout = (exercise: Exercise) => {
    setCurrentWorkout(prev => [
      ...prev, 
      { id: Date.now().toString(), exercise, sets: 3, reps: 10, weight: 100 }
    ]);
    setExerciseSelectorOpen(false);
    setMuscleFilter(null); 
  };

  const updateWorkoutItem = (id: string, field: 'sets' | 'reps' | 'weight', value: number) => {
    setCurrentWorkout(prev => prev.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  const removeFromWorkout = (id: string) => {
    setCurrentWorkout(prev => prev.filter(item => item.id !== id));
  };

  const toggleMuscleSelection = (muscle: MuscleGroup) => {
    setNewExerciseMuscles(prev => 
      prev.includes(muscle) ? prev.filter(m => m !== muscle) : [...prev, muscle]
    );
  };

  const updateTheme = (theme: Theme) => {
    setUserSettings(prev => ({ ...prev, theme }));
  };

  // --- RENDERERS ---

  const renderTracker = () => (
    <div className="space-y-4 pb-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl text-neon-green font-header tracking-tighter glow">MISSION LOG</h2>
        <div className="text-xs text-neon-cyan border border-neon-cyan px-2 py-1 font-mono">SYS.READY</div>
      </div>

      {savedWorkouts.length > 0 && (
        <div className="mb-6">
          <h3 className="text-neon-pink font-header mb-2 text-sm uppercase">Saved Protocols</h3>
          <div className="flex gap-3 overflow-x-auto pb-2 custom-scrollbar">
            {savedWorkouts.map(sw => (
              <button 
                key={sw.id}
                onClick={() => loadWorkout(sw)}
                className="flex-none bg-panel border border-neon-pink/50 p-3 rounded-sm min-w-[120px] hover:bg-neon-pink/10 transition-colors"
              >
                <div className="text-neon-pink font-bold text-sm truncate">{sw.name}</div>
                <div className="text-[10px] text-gray-500">{sw.items.length} EXERCISES</div>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-4">
        {exerciseStats.map(stat => (
          <RetroCard key={stat.id} className="group relative overflow-hidden transition-all hover:bg-white/5" title={stat.primaryMuscle}>
            <div className="flex justify-between items-center z-10 relative">
              <div 
                className="flex-1 cursor-pointer"
                onClick={() => { setSelectedExerciseForLog(stat); setLogModalOpen(true); }}
              >
                <div className="flex items-center gap-3">
                  <h3 className="text-xl font-bold text-white font-mono group-hover:text-neon-pink transition-colors">{stat.name}</h3>
                  {stat.isCustom && <span className="text-[10px] px-1 border border-neon-purple text-neon-purple">CUSTOM</span>}
                </div>
                
                <div className="flex flex-wrap gap-1 mt-2">
                   {stat.muscleGroups.map(mg => (
                     <span key={mg} className="text-[10px] px-1.5 py-0.5 rounded-sm bg-bg-base border border-gray-700" style={{ color: MUSCLE_COLORS[mg] }}>
                        {mg.toUpperCase()}
                     </span>
                   ))}
                </div>

                <div className="text-sm text-gray-400 mt-2 flex gap-6 font-mono">
                  <span>MAX: <span className="text-neon-green text-lg">{stat.peakWeight}</span> {userSettings.unit === 'imperial' ? 'LBS' : 'KG'}</span>
                  <span>RTG: <span className={`text-lg ${stat.bestScore >= 8 ? 'text-neon-green' : stat.bestScore >= 5 ? 'text-neon-yellow' : 'text-neon-orange'}`}>{stat.bestScore || '-'}</span>/10</span>
                </div>
              </div>
              
              <button 
                onClick={(e) => { e.stopPropagation(); setSelectedExerciseForLog(stat); setGraphModalOpen(true); }}
                className="p-3 border border-neon-cyan text-neon-cyan hover:bg-neon-cyan hover:text-bg-base transition-all rounded-sm"
              >
                <BarChart2 size={20} />
              </button>
            </div>
          </RetroCard>
        ))}
      </div>
    </div>
  );

  const renderDesigner = () => {
    const totalCalories = currentWorkout.reduce((acc, item) => {
      if (item.exercise.isCardio) {
        const kg = userSettings.weight * 0.453592;
        return acc + ((item.exercise.calorieFactor * 3.5 * kg) / 200) * (item.sets * item.reps); 
      } else {
        return acc + (item.weight * item.reps * item.sets * item.exercise.calorieFactor);
      }
    }, 0);

    return (
      <div className="flex flex-col h-full">
        <div className="flex justify-between items-center mb-2 flex-none">
           <button onClick={() => setCurrentPage(Page.TRACKER)} className="text-neon-cyan flex items-center hover:underline font-mono">
             <ArrowLeft size={16} className="mr-1" /> BACK
           </button>
           <div className="flex gap-2">
             <button onClick={() => setSaveWorkoutModalOpen(true)} className="text-neon-green flex items-center border border-neon-green px-2 py-1 hover:bg-neon-green hover:text-bg-base transition-colors">
               <Save size={14} className="mr-1"/> SAVE
             </button>
           </div>
        </div>

        <div className="flex justify-center gap-4 mb-2">
          {['front', 'side', 'back'].map(view => (
            <button 
              key={view}
              onClick={() => setDesignerView(view as any)}
              className={`text-xs uppercase px-3 py-1 border ${designerView === view ? 'border-neon-pink text-neon-pink' : 'border-gray-700 text-gray-500'}`}
            >
              {view}
            </button>
          ))}
        </div>

        <div className="flex-none h-[320px] w-full bg-panel border-y border-neon-purple/30 relative mb-4 overflow-hidden">
           <RadarScanner />
           <div className="absolute inset-0 flex items-center justify-center p-4">
              <MuscleMap 
                intensity={designerIntensity} 
                className="h-full w-auto" 
                view={designerView}
                onMuscleClick={(muscle) => {
                  setMuscleFilter(muscle);
                  setExerciseSelectorOpen(true);
                }}
              />
           </div>
           
           <div className="absolute bottom-2 left-2 text-[10px] text-gray-500 bg-bg-base px-2 py-1 border border-gray-800">
             TAP MUSCLE TO FILTER
           </div>

           <div className="absolute top-2 right-2 text-right bg-bg-base p-2 border-l-2 border-neon-orange backdrop-blur-sm">
             <div className="text-[10px] text-gray-400 font-mono tracking-widest mb-1">PROJECTED BURN</div>
             <div className="text-2xl text-neon-orange font-mono font-bold">{Math.round(totalCalories)} <span className="text-sm">KCAL</span></div>
           </div>
        </div>

        <div className="flex-1 overflow-y-auto space-y-3 pb-20 pr-1">
          {currentWorkout.length === 0 && (
            <div className="text-center py-10 text-gray-500 border border-dashed border-gray-800 font-mono">
              NO OBJECTIVES SET.
              <br/>
              INITIATE SEQUENCE.
            </div>
          )}
          
          {currentWorkout.map(item => (
            <div key={item.id} className="relative group border border-gray-800 bg-panel p-3 flex flex-col gap-2 shadow-lg">
               <div className="flex justify-between items-start">
                  <div>
                    <span className="text-neon-green font-bold text-lg font-header block">{item.exercise.name}</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {item.exercise.muscleGroups.map(mg => (
                        <span key={mg} className="text-[9px] text-gray-400 uppercase">{mg}</span>
                      ))}
                    </div>
                  </div>
                  <button 
                    onClick={() => removeFromWorkout(item.id)}
                    className="text-gray-600 hover:text-red-500 transition-colors p-2"
                  >
                    <X size={16} />
                  </button>
               </div>
               
               <div className="grid grid-cols-3 gap-4 mt-2">
                  <div className="flex flex-col">
                    <label className="text-[10px] text-neon-cyan uppercase font-mono">Sets</label>
                    <input 
                      type="number" 
                      value={item.sets}
                      onChange={(e) => updateWorkoutItem(item.id, 'sets', Number(e.target.value))}
                      className="bg-bg-base border-b border-gray-600 text-white font-mono focus:border-neon-cyan focus:outline-none p-1"
                    />
                  </div>
                  <div className="flex flex-col">
                    <label className="text-[10px] text-neon-cyan uppercase font-mono">{item.exercise.isCardio ? 'Mins' : 'Reps'}</label>
                    <input 
                      type="number" 
                      value={item.reps}
                      onChange={(e) => updateWorkoutItem(item.id, 'reps', Number(e.target.value))}
                      className="bg-bg-base border-b border-gray-600 text-white font-mono focus:border-neon-cyan focus:outline-none p-1"
                    />
                  </div>
                  {!item.exercise.isCardio && (
                    <div className="flex flex-col">
                      <label className="text-[10px] text-neon-cyan uppercase font-mono">Lbs</label>
                      <input 
                        type="number" 
                        value={item.weight}
                        onChange={(e) => updateWorkoutItem(item.id, 'weight', Number(e.target.value))}
                        className="bg-bg-base border-b border-gray-600 text-white font-mono focus:border-neon-cyan focus:outline-none p-1"
                      />
                    </div>
                  )}
               </div>
            </div>
          ))}
        </div>
        
        <div className="absolute bottom-4 left-4 right-4 z-20">
          <NeonButton 
            className="w-full flex justify-center items-center py-4 bg-panel backdrop-blur shadow-[0_0_15px_var(--color-primary)]"
            onClick={() => setExerciseSelectorOpen(true)}
            color="green"
          >
            <Plus size={18} className="mr-2" /> ADD ORDNANCE
          </NeonButton>
        </div>
      </div>
    );
  };

  const renderSettings = () => (
    <div className="space-y-6">
      <h2 className="text-3xl text-neon-pink font-header font-bold mb-6">PILOT CONFIG</h2>
      
      <RetroCard title="VISUAL SCHEME">
        <div className="grid grid-cols-2 gap-3 mt-2">
          {[
            { id: 'default', name: 'SYSTEM 84', color: 'bg-[#39ff14]' },
            { id: 'monochrome', name: 'MONO', color: 'bg-white' },
            { id: 'miami', name: 'VICE', color: 'bg-[#ff69b4]' },
            { id: 'analog', name: 'ANALOG', color: 'bg-[#c17c59]' },
            { id: 'forest', name: 'FOREST', color: 'bg-[#4ade80]' },
            { id: 'red', name: 'VIRTUAL', color: 'bg-[#ff0000]' },
          ].map((t) => (
             <button
               key={t.id}
               onClick={() => updateTheme(t.id as Theme)}
               className={`p-3 border flex items-center justify-between group transition-all ${userSettings.theme === t.id ? 'border-neon-green bg-white/10' : 'border-gray-700 hover:border-gray-500'}`}
             >
                <span className={`text-sm font-bold ${userSettings.theme === t.id ? 'text-neon-green' : 'text-gray-400'}`}>{t.name}</span>
                <div className={`w-3 h-3 rounded-full ${t.color} ${userSettings.theme === t.id ? 'shadow-[0_0_8px_currentColor]' : ''}`}></div>
             </button>
          ))}
        </div>
      </RetroCard>

      <RetroCard title="BIOMETRICS">
        <div className="space-y-6 mt-2">
          <TerminalInput 
            label="WEIGHT (LBS)" 
            type="number" 
            value={userSettings.weight} 
            onChange={(e: any) => setUserSettings({...userSettings, weight: Number(e.target.value)})} 
          />
          <TerminalInput 
            label="HEIGHT (CM)" 
            type="number" 
            value={userSettings.height} 
            onChange={(e: any) => setUserSettings({...userSettings, height: Number(e.target.value)})} 
          />
        </div>
      </RetroCard>
      
      <div className="text-xs text-gray-600 text-center mt-20 font-mono">
        MuscleOS v5.0 // SYSTEM 84
      </div>
    </div>
  );

  return (
    <div id="app-wrapper" className={`h-screen w-screen font-mono selection:bg-neon-pink selection:text-white overflow-hidden flex flex-col theme-${userSettings.theme}`}>
      <div className="grid-bg fixed inset-0 opacity-20 pointer-events-none z-0"></div>
      
      <header className="flex-none relative z-30 border-b border-grid-line bg-panel p-4 flex justify-between items-center shadow-lg shadow-neon-purple/20">
        <h1 className="text-2xl font-header font-bold italic tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-neon-pink via-neon-purple to-neon-cyan" style={{ textShadow: '0 0 10px var(--color-tertiary)' }}>
          MUSCLE<span className="text-white">OS</span>
        </h1>
        <div className="flex gap-2 text-[10px] text-neon-green/80 font-mono">
           <span className="animate-pulse text-neon-green">●</span>
           <span>ONLINE</span>
        </div>
      </header>

      <main className="flex-1 relative z-10 overflow-y-auto p-4 scroll-smooth pb-24">
        {currentPage === Page.TRACKER && renderTracker()}
        {currentPage === Page.DESIGNER && renderDesigner()}
        {currentPage === Page.SETTINGS && renderSettings()}
      </main>

      <nav className="flex-none relative z-30 bg-bg-base border-t border-grid-line pb-safe">
        <div className="flex justify-around items-center h-16">
          <button 
            onClick={() => setCurrentPage(Page.TRACKER)}
            className={`flex flex-col items-center justify-center w-full h-full transition-all ${currentPage === Page.TRACKER ? 'text-neon-green bg-neon-green/5 shadow-[0_-2px_10px_var(--color-primary)]' : 'text-gray-500 hover:text-white'}`}
          >
            <Activity size={24} />
            <span className="text-[10px] mt-1 font-mono tracking-widest">LOGS</span>
          </button>
          
          <div className="relative -top-6">
             <button 
               onClick={() => setCurrentPage(Page.DESIGNER)}
               className={`bg-bg-base border-2 border-neon-pink rounded-full p-4 shadow-[0_0_20px_var(--color-accent)] hover:scale-110 transition-transform ${currentPage === Page.DESIGNER ? 'bg-neon-pink text-bg-base' : 'text-neon-pink'}`}
             >
               <Plus size={32} />
             </button>
          </div>

          <button 
            onClick={() => setCurrentPage(Page.SETTINGS)}
            className={`flex flex-col items-center justify-center w-full h-full transition-all ${currentPage === Page.SETTINGS ? 'text-neon-cyan bg-neon-cyan/5 shadow-[0_-2px_10px_var(--color-secondary)]' : 'text-gray-500 hover:text-white'}`}
          >
            <Settings size={24} />
            <span className="text-[10px] mt-1 font-mono tracking-widest">CONFIG</span>
          </button>
        </div>
      </nav>

      {/* --- MODALS --- */}

      {saveWorkoutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-bg-base/80 backdrop-blur-sm">
           <RetroCard className="w-full max-w-sm bg-bg-base border-neon-green" title="SAVE PROTOCOL">
             <TerminalInput 
                label="PROTOCOL NAME" 
                value={workoutNameInput} 
                onChange={(e: any) => setWorkoutNameInput(e.target.value)}
                placeholder="E.G. LEG DAY ALPHA"
              />
              <div className="flex gap-4 mt-6">
                <NeonButton onClick={() => setSaveWorkoutModalOpen(false)} color="red" className="flex-1">CANCEL</NeonButton>
                <NeonButton onClick={handleSaveWorkout} color="green" className="flex-1">SAVE</NeonButton>
              </div>
           </RetroCard>
        </div>
      )}

      {logModalOpen && selectedExerciseForLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-bg-base/80 backdrop-blur-sm">
          <RetroCard className="w-full max-w-md bg-bg-base border-neon-green shadow-[0_0_30px_var(--color-primary)]" title="NEW ENTRY">
            <div className="text-center mb-6">
              <h3 className="text-2xl text-white font-header font-bold">{selectedExerciseForLog.name}</h3>
              <div className="flex justify-center gap-1 mt-1">
                 {selectedExerciseForLog.muscleGroups.map(mg => (
                   <span key={mg} className="text-xs text-neon-green uppercase font-mono">{mg}</span>
                 ))}
              </div>
            </div>
            
            <div className="space-y-6">
              {selectedExerciseForLog.isCardio ? (
                 <TerminalInput 
                    label="DURATION (MINS)" 
                    type="number" 
                    value={logDuration} 
                    onChange={(e: any) => setLogDuration(e.target.value)} 
                    placeholder="0"
                  />
              ) : (
                <>
                  <TerminalInput 
                    label="WEIGHT (LBS)" 
                    type="number" 
                    value={logWeight} 
                    onChange={(e: any) => setLogWeight(e.target.value)} 
                    placeholder="0"
                  />
                  <TerminalInput 
                    label="REPS" 
                    type="number" 
                    value={logReps} 
                    onChange={(e: any) => setLogReps(e.target.value)} 
                    placeholder="0"
                  />
                </>
              )}
              
              <div className="flex gap-4 mt-8">
                <NeonButton onClick={() => setLogModalOpen(false)} color="red" className="flex-1">CANCEL</NeonButton>
                <NeonButton onClick={handleSaveLog} color="green" className="flex-1">CONFIRM</NeonButton>
              </div>
            </div>
          </RetroCard>
        </div>
      )}

      {createExerciseOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-bg-base/80 backdrop-blur-sm">
          <RetroCard className="w-full max-w-md bg-bg-base border-neon-purple shadow-[0_0_30px_var(--color-tertiary)]" title="DEFINE PROTOCOL">
             <div className="space-y-4 max-h-[80vh] overflow-y-auto">
                <TerminalInput 
                  label="PROTOCOL NAME" 
                  value={newExerciseName} 
                  onChange={(e: any) => setNewExerciseName(e.target.value)}
                  placeholder="E.G. SKULLCRUSHER"
                />
                
                <div className="flex flex-col space-y-1">
                   <span className="text-xs text-neon-cyan uppercase font-mono">TARGET MUSCLES</span>
                   <div className="grid grid-cols-2 gap-2 mt-2">
                     {Object.keys(MUSCLE_COLORS).map(m => (
                       <button
                         key={m}
                         onClick={() => toggleMuscleSelection(m as MuscleGroup)}
                         className={`text-xs px-2 py-1 text-left border ${newExerciseMuscles.includes(m as MuscleGroup) ? 'border-neon-purple bg-neon-purple text-bg-base' : 'border-gray-700 text-gray-400'}`}
                       >
                         {m.toUpperCase()}
                       </button>
                     ))}
                   </div>
                </div>

                <div className="flex items-center gap-2 mt-4">
                   <input 
                      type="checkbox" 
                      id="isCardio" 
                      checked={newExerciseIsCardio} 
                      onChange={(e) => setNewExerciseIsCardio(e.target.checked)}
                      className="accent-neon-pink w-5 h-5"
                   />
                   <label htmlFor="isCardio" className="text-white font-mono uppercase">CARDIO PROTOCOL?</label>
                </div>

                <div className="flex gap-4 mt-6">
                   <NeonButton onClick={() => setCreateExerciseOpen(false)} color="red" className="flex-1">ABORT</NeonButton>
                   <NeonButton onClick={handleCreateExercise} color="cyan" className="flex-1">INITIALIZE</NeonButton>
                </div>
             </div>
          </RetroCard>
        </div>
      )}

      {exerciseSelectorOpen && (
        <div className="fixed inset-0 z-50 bg-bg-base/95 p-4 pt-10 overflow-hidden flex flex-col">
          <div className="max-w-md mx-auto w-full flex-1 flex flex-col">
             <div className="flex justify-between items-center border-b border-neon-green pb-4 mb-4 flex-none">
                <div>
                  <h2 className="text-neon-green text-2xl font-header">SELECT ORDNANCE</h2>
                  {muscleFilter && (
                    <div className="text-xs text-neon-orange uppercase mt-1">FILTER: {muscleFilter}</div>
                  )}
                </div>
                <button onClick={() => { setExerciseSelectorOpen(false); setMuscleFilter(null); }}><X className="text-red-500 hover:scale-125 transition-transform" /></button>
             </div>
             
             <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                <button 
                  onClick={() => { setExerciseSelectorOpen(false); setCreateExerciseOpen(true); }}
                  className="w-full p-4 mb-4 border border-dashed border-neon-purple text-neon-purple hover:bg-neon-purple/10 flex justify-center items-center font-mono tracking-widest"
                >
                   <Plus size={16} className="mr-2" /> CREATE CUSTOM
                </button>
                
                {filteredExercises.length === 0 && (
                   <div className="text-center text-gray-500 py-4">NO PROTOCOLS FOUND FOR THIS TARGET.</div>
                )}

                {filteredExercises.map(ex => (
                  <div 
                      key={ex.id} 
                      onClick={() => addToWorkout(ex)}
                      className="p-4 border border-gray-800 bg-panel hover:border-neon-cyan hover:bg-neon-cyan/5 cursor-pointer flex justify-between items-center transition-all group"
                  >
                    <div className="flex flex-col">
                      <span className="text-white font-mono text-lg group-hover:pl-2 transition-all">{ex.name}</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {ex.muscleGroups.map(mg => (
                          <span key={mg} className="text-[10px] text-gray-500" style={{ color: MUSCLE_COLORS[mg] }}>{mg} </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
             </div>
          </div>
        </div>
      )}

      {graphModalOpen && selectedExerciseForLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-bg-base/90 backdrop-blur-md">
           <RetroCard className="w-full max-w-lg h-[500px] flex flex-col shadow-[0_0_50px_var(--color-secondary)] border-neon-cyan" title="PERFORMANCE GRAPH">
             <div className="flex justify-between mb-6">
               <h3 className="text-neon-cyan font-header text-xl">{selectedExerciseForLog.name} HISTORY</h3>
               <button onClick={() => setGraphModalOpen(false)}><X className="text-red-500 hover:rotate-90 transition-transform" /></button>
             </div>
             <div className="flex-1 w-full min-h-0">
               {logs.filter(l => l.exerciseId === selectedExerciseForLog.id).length > 0 ? (
                 <ResponsiveContainer width="100%" height="100%">
                   <LineChart data={logs.filter(l => l.exerciseId === selectedExerciseForLog.id)}>
                     <CartesianGrid stroke="#222" strokeDasharray="3 3" />
                     <XAxis dataKey="date" stroke="#666" fontSize={10} tickFormatter={(val) => val.slice(5)} />
                     <YAxis stroke="#666" fontSize={10} />
                     <Tooltip 
                       contentStyle={{ backgroundColor: 'var(--color-bg)', borderColor: 'var(--color-primary)', color: '#fff', fontFamily: 'Rajdhani' }} 
                       itemStyle={{ color: 'var(--color-primary)' }}
                       cursor={{stroke: 'var(--color-primary)', strokeWidth: 1}}
                     />
                     <Line 
                        type="monotone" 
                        dataKey="weight" 
                        stroke="var(--color-primary)" 
                        strokeWidth={3} 
                        dot={{ fill: 'var(--color-bg)', stroke: 'var(--color-primary)', strokeWidth: 2, r: 4 }}
                        activeDot={{ r: 6, fill: 'var(--color-primary)' }}
                     />
                   </LineChart>
                 </ResponsiveContainer>
               ) : (
                 <div className="flex flex-col items-center justify-center h-full text-gray-600 space-y-2">
                    <Activity size={48} className="opacity-20" />
                    <span className="font-mono">NO DATA FOUND</span>
                 </div>
               )}
             </div>
           </RetroCard>
        </div>
      )}

    </div>
  );
}

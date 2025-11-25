import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, StopCircle, Save, Check, ChevronDown, Music } from 'lucide-react';
import { PracticeSession, RepertoireItem } from '../types';
import { Labels } from '../services/i18n';

interface TimerProps {
  repertoire: RepertoireItem[];
  onSave: (session: Omit<PracticeSession, 'id'>) => void;
  preselectedPieceId?: string | null;
  labels: Labels;
}

const Timer: React.FC<TimerProps> = ({ repertoire, onSave, preselectedPieceId, labels }) => {
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [showForm, setShowForm] = useState(false);
  
  // Form State
  const [notes, setNotes] = useState('');
  const [manualPieces, setManualPieces] = useState('');
  const [selectedPieceIds, setSelectedPieceIds] = useState<string[]>([]);
  const [mood, setMood] = useState<PracticeSession['mood']>('good');

  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (preselectedPieceId) {
        setSelectedPieceIds([preselectedPieceId]);
    }
  }, [preselectedPieceId]);

  useEffect(() => {
    if (isActive) {
      intervalRef.current = window.setInterval(() => {
        setSeconds(s => s + 1);
      }, 1000);
    } else if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, [isActive]);

  const toggleTimer = () => setIsActive(!isActive);

  const stopTimer = () => {
    setIsActive(false);
    setShowForm(true);
  };

  const handlePieceToggle = (id: string) => {
    if (selectedPieceIds.includes(id)) {
        setSelectedPieceIds(selectedPieceIds.filter(p => p !== id));
    } else {
        setSelectedPieceIds([...selectedPieceIds, id]);
    }
  };

  const handleSave = () => {
    const durationMinutes = Math.max(1, Math.round(seconds / 60));
    
    // Combine manual names and selected repertoire titles for the display list
    const selectedRepertoireTitles = repertoire
        .filter(r => selectedPieceIds.includes(r.id))
        .map(r => r.title);
    
    const manualList = manualPieces.split(',').map(p => p.trim()).filter(p => p.length > 0);
    const allPieceNames = [...selectedRepertoireTitles, ...manualList];

    onSave({
      date: new Date().toISOString(),
      durationMinutes,
      pieces: allPieceNames,
      pieceIds: selectedPieceIds,
      notes,
      mood
    });
    
    // Reset
    setSeconds(0);
    setNotes('');
    setManualPieces('');
    setSelectedPieceIds([]);
    setShowForm(false);
  };

  const formatTime = (totalSeconds: number) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${h > 0 ? h + ':' : ''}${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const getActivePieceName = () => {
    if (selectedPieceIds.length === 0) return null;
    const piece = repertoire.find(r => r.id === selectedPieceIds[0]);
    return piece ? piece.title : null;
  };

  if (showForm) {
    return (
      <div className="bg-piano-dark p-6 rounded-2xl shadow-xl border border-piano-gray/50 animate-fade-in">
        <h2 className="text-2xl font-serif text-piano-gold mb-4">{labels.timer.logSession}</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">{labels.timer.duration}</label>
            <div className="text-3xl font-mono text-white">{formatTime(seconds)} <span className="text-base text-gray-500">({Math.max(1, Math.round(seconds/60))} {labels.stats.min})</span></div>
          </div>
          
          <div>
            <label className="block text-sm text-gray-400 mb-2">{labels.timer.manualLabel}</label>
            
            {/* Repertoire Selection */}
            {repertoire.length > 0 && (
                <div className="mb-3 grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto custom-scrollbar">
                    {repertoire.map(item => (
                        <div 
                            key={item.id}
                            onClick={() => handlePieceToggle(item.id)}
                            className={`cursor-pointer p-2 rounded-lg border text-sm flex items-center justify-between transition-all ${
                                selectedPieceIds.includes(item.id) 
                                ? 'bg-piano-gold/20 border-piano-gold text-white' 
                                : 'bg-piano-black border-piano-gray text-gray-400 hover:border-gray-500'
                            }`}
                        >
                            <span className="truncate mr-2">{item.title}</span>
                            {selectedPieceIds.includes(item.id) && <Check size={14} className="text-piano-gold" />}
                        </div>
                    ))}
                </div>
            )}

            <input 
              type="text" 
              value={manualPieces}
              onChange={(e) => setManualPieces(e.target.value)}
              placeholder={repertoire.length > 0 ? labels.timer.whatToPractice : labels.timer.manualPlaceholder}
              className="w-full bg-piano-black border border-piano-gray rounded-lg p-3 text-white focus:outline-none focus:border-piano-gold transition-colors text-sm"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">{labels.timer.notes}</label>
            <textarea 
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={labels.timer.notesPlaceholder}
              rows={3}
              className="w-full bg-piano-black border border-piano-gray rounded-lg p-3 text-white focus:outline-none focus:border-piano-gold transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">{labels.timer.mood}</label>
            <div className="flex gap-2 flex-wrap">
              {(['great', 'good', 'neutral', 'bad', 'frustrated'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setMood(m)}
                  className={`px-3 py-1.5 rounded-full text-xs sm:text-sm capitalize transition-all ${mood === m ? 'bg-piano-gold text-piano-black font-bold' : 'bg-piano-gray text-gray-300 hover:bg-gray-600'}`}
                >
                  {labels.moods[m]}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button 
              onClick={() => setShowForm(false)}
              className="flex-1 py-3 rounded-lg border border-piano-gray text-gray-300 hover:bg-piano-gray/20 transition-colors"
            >
              {labels.common.cancel}
            </button>
            <button 
              onClick={handleSave}
              className="flex-1 py-3 rounded-lg bg-piano-gold text-piano-black font-bold hover:bg-white transition-colors flex items-center justify-center gap-2"
            >
              <Save size={18} />
              {labels.timer.saveLog}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-6 w-full max-w-md mx-auto">
      
      {/* Session Focus Selector (Before Start) */}
      <div className="mb-6 w-full px-4 relative z-20">
        <label className="block text-center text-xs text-gray-400 uppercase tracking-wider mb-2 font-semibold">
           {isActive ? labels.timer.currentFocus : labels.timer.whatToPractice}
        </label>
        <div className="relative">
             <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Music size={16} className={isActive ? 'text-piano-gold' : 'text-gray-500'} />
             </div>
             <select
                value={selectedPieceIds[0] || ''}
                onChange={(e) => {
                    const val = e.target.value;
                    setSelectedPieceIds(val ? [val] : []);
                }}
                disabled={isActive}
                className={`w-full appearance-none bg-piano-black/50 border rounded-xl py-3 pl-10 pr-10 text-center font-medium focus:outline-none focus:border-piano-gold transition-all cursor-pointer ${
                    isActive 
                    ? 'border-piano-gold/50 text-piano-gold' 
                    : 'border-piano-gray text-white hover:border-gray-500'
                }`}
            >
                <option value="">{labels.timer.freePlay}</option>
                {repertoire.map((item) => (
                    <option key={item.id} value={item.id}>
                         {item.title}
                    </option>
                ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-400">
                <ChevronDown size={16} />
            </div>
        </div>
      </div>

      <div className="text-7xl sm:text-8xl font-mono font-light text-white mb-10 tracking-wider drop-shadow-lg tabular-nums">
        {formatTime(seconds)}
      </div>
      
      <div className="flex gap-8 items-center relative z-10">
        {!isActive && seconds === 0 ? (
          <button 
            onClick={toggleTimer}
            className="w-20 h-20 rounded-full bg-piano-gold text-piano-black flex items-center justify-center hover:scale-105 transition-transform shadow-[0_0_20px_rgba(212,175,55,0.3)]"
          >
            <Play size={32} fill="currentColor" />
          </button>
        ) : (
          <>
            <button 
              onClick={toggleTimer}
              className={`w-16 h-16 rounded-full flex items-center justify-center transition-all ${isActive ? 'bg-piano-dark border-2 border-piano-gold text-piano-gold' : 'bg-piano-gold text-piano-black'}`}
            >
              {isActive ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" />}
            </button>
            
            <button 
              onClick={stopTimer}
              className="w-16 h-16 rounded-full bg-red-500/10 border-2 border-red-500 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-colors"
            >
              <StopCircle size={28} />
            </button>
          </>
        )}
      </div>
      <p className="mt-8 text-piano-gray text-sm uppercase tracking-widest font-medium h-6">
        {isActive ? (
            getActivePieceName() ? `${labels.timer.practicing}: ${getActivePieceName()}` : `${labels.timer.practicing}...`
        ) : (
            seconds > 0 ? labels.timer.paused : labels.timer.ready
        )}
      </p>
    </div>
  );
};

export default Timer;
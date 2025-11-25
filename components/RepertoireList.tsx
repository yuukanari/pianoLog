import React, { useState } from 'react';
import { RepertoireItem, Difficulty, PieceStatus } from '../types';
import { Plus, Edit2, Trash2, Music, BookOpen } from 'lucide-react';
import { Labels } from '../services/i18n';

interface RepertoireListProps {
  items: RepertoireItem[];
  onSave: (item: RepertoireItem) => void;
  onDelete: (id: string) => void;
  onPractice: (item: RepertoireItem) => void;
  labels: Labels;
}

const RepertoireList: React.FC<RepertoireListProps> = ({ items, onSave, onDelete, onPractice, labels }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [currentItem, setCurrentItem] = useState<Partial<RepertoireItem>>({});

  const handleEdit = (item?: RepertoireItem) => {
    if (item) {
      setCurrentItem(item);
    } else {
      setCurrentItem({
        title: '',
        composer: '',
        difficulty: 'intermediate',
        status: 'learning',
        notes: '',
      });
    }
    setIsEditing(true);
  };

  const handleSaveForm = () => {
    if (!currentItem.title || !currentItem.composer) return;

    const itemToSave: RepertoireItem = {
      id: currentItem.id || crypto.randomUUID(),
      title: currentItem.title,
      composer: currentItem.composer,
      difficulty: currentItem.difficulty || 'intermediate',
      status: currentItem.status || 'learning',
      notes: currentItem.notes || '',
      addedDate: currentItem.addedDate || new Date().toISOString(),
      targetTempo: currentItem.targetTempo,
    };

    onSave(itemToSave);
    setIsEditing(false);
    setCurrentItem({});
  };

  const statusColors: Record<PieceStatus, string> = {
    planned: 'bg-gray-700 text-gray-300',
    learning: 'bg-blue-900/50 text-blue-200 border-blue-700',
    polishing: 'bg-purple-900/50 text-purple-200 border-purple-700',
    mastered: 'bg-yellow-900/30 text-yellow-500 border-yellow-700',
    maintained: 'bg-green-900/30 text-green-400 border-green-700',
  };

  if (isEditing) {
    return (
      <div className="bg-piano-dark p-6 rounded-2xl shadow-xl border border-piano-gray/50 animate-fade-in">
        <h2 className="text-2xl font-serif text-piano-gold mb-6">{currentItem.id ? labels.repertoire.edit : labels.repertoire.add}</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">{labels.repertoire.name}</label>
            <input 
              type="text" 
              value={currentItem.title || ''}
              onChange={(e) => setCurrentItem({...currentItem, title: e.target.value})}
              className="w-full bg-piano-black border border-piano-gray rounded-lg p-3 text-white focus:outline-none focus:border-piano-gold transition-colors"
              placeholder="e.g. Clair de Lune"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">{labels.repertoire.composer}</label>
            <input 
              type="text" 
              value={currentItem.composer || ''}
              onChange={(e) => setCurrentItem({...currentItem, composer: e.target.value})}
              className="w-full bg-piano-black border border-piano-gray rounded-lg p-3 text-white focus:outline-none focus:border-piano-gold transition-colors"
              placeholder="e.g. Claude Debussy"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">{labels.repertoire.difficulty}</label>
              <select 
                value={currentItem.difficulty}
                onChange={(e) => setCurrentItem({...currentItem, difficulty: e.target.value as Difficulty})}
                className="w-full bg-piano-black border border-piano-gray rounded-lg p-3 text-white focus:outline-none focus:border-piano-gold transition-colors"
              >
                {(['beginner', 'intermediate', 'advanced', 'professional'] as const).map((key) => (
                  <option key={key} value={key}>{labels.repertoire.labels[key]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">{labels.repertoire.status}</label>
              <select 
                value={currentItem.status}
                onChange={(e) => setCurrentItem({...currentItem, status: e.target.value as PieceStatus})}
                className="w-full bg-piano-black border border-piano-gray rounded-lg p-3 text-white focus:outline-none focus:border-piano-gold transition-colors"
              >
                {(['planned', 'learning', 'polishing', 'mastered', 'maintained'] as const).map((key) => (
                  <option key={key} value={key}>{labels.repertoire.labels[key]}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
             <label className="block text-sm text-gray-400 mb-1">{labels.repertoire.notes}</label>
             <textarea 
                value={currentItem.notes || ''}
                onChange={(e) => setCurrentItem({...currentItem, notes: e.target.value})}
                className="w-full bg-piano-black border border-piano-gray rounded-lg p-3 text-white focus:outline-none focus:border-piano-gold transition-colors"
                rows={3}
             />
          </div>

          <div className="flex gap-3 mt-6">
            <button 
              onClick={() => setIsEditing(false)}
              className="flex-1 py-3 rounded-lg border border-piano-gray text-gray-300 hover:bg-piano-gray/20 transition-colors"
            >
              {labels.common.cancel}
            </button>
            <button 
              onClick={handleSaveForm}
              disabled={!currentItem.title || !currentItem.composer}
              className="flex-1 py-3 rounded-lg bg-piano-gold text-piano-black font-bold hover:bg-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {labels.common.save}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-serif text-white">{labels.repertoire.title}</h2>
        <button 
          onClick={() => handleEdit()}
          className="bg-piano-gold text-piano-black px-4 py-2 rounded-lg font-semibold flex items-center gap-2 hover:bg-white transition-colors"
        >
          <Plus size={18} /> {labels.repertoire.add}
        </button>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-20 text-gray-500 bg-piano-dark/30 rounded-xl border border-dashed border-piano-gray">
          <BookOpen size={48} className="mx-auto mb-4 opacity-30" />
          <p className="mb-2">{labels.repertoire.empty}</p>
          <p className="text-sm">{labels.repertoire.emptySub}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {items.map((item) => (
            <div key={item.id} className="bg-piano-dark border border-piano-gray/30 rounded-xl p-5 hover:border-piano-gold/50 transition-colors group relative">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="text-xl font-serif text-piano-gold">{item.title}</h3>
                    <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border ${statusColors[item.status]}`}>
                      {labels.repertoire.labels[item.status]}
                    </span>
                  </div>
                  <p className="text-gray-400 italic font-serif mb-3">{item.composer}</p>
                  
                  <div className="flex gap-4 text-sm text-gray-500 mb-3">
                     <span>{labels.repertoire.labels[item.difficulty]}</span>
                     {item.targetTempo && <span>{item.targetTempo} BPM</span>}
                  </div>

                  {item.notes && (
                    <p className="text-sm text-gray-400 bg-black/20 p-2 rounded border-l-2 border-gray-600 mb-4">
                      {item.notes}
                    </p>
                  )}

                  <div className="flex gap-3">
                     <button 
                        onClick={() => onPractice(item)}
                        className="text-sm bg-piano-gray/30 hover:bg-piano-gold hover:text-piano-black text-white px-3 py-1.5 rounded transition-colors flex items-center gap-1.5"
                     >
                       <Music size={14} /> {labels.repertoire.practice}
                     </button>
                  </div>
                </div>

                <div className="flex flex-col gap-2 ml-4">
                  <button 
                    onClick={() => handleEdit(item)}
                    className="p-2 text-gray-600 hover:text-white transition-colors"
                    title={labels.common.edit}
                  >
                    <Edit2 size={16} />
                  </button>
                  <button 
                    onClick={() => {
                        if(window.confirm(labels.common.confirmDelete)) onDelete(item.id);
                    }}
                    className="p-2 text-gray-600 hover:text-red-400 transition-colors"
                    title={labels.common.delete}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RepertoireList;
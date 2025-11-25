import React from 'react';
import { PracticeSession } from '../types';
import { Calendar, Clock, Music, Trash2, MessageSquare } from 'lucide-react';
import { Labels } from '../services/i18n';

interface SessionListProps {
  sessions: PracticeSession[];
  onDelete: (id: string) => void;
  onGetFeedback: (session: PracticeSession) => void;
  labels: Labels;
}

const SessionList: React.FC<SessionListProps> = ({ sessions, onDelete, onGetFeedback, labels }) => {
  if (sessions.length === 0) {
    return (
      <div className="text-center py-20 text-gray-500">
        <Music size={48} className="mx-auto mb-4 opacity-30" />
        <p>{labels.history.empty}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {sessions.map((session) => (
        <div key={session.id} className="bg-piano-dark border border-piano-gray/30 rounded-xl p-5 hover:border-piano-gold/50 transition-colors group">
          <div className="flex justify-between items-start mb-2">
            <div className="flex items-center gap-2 text-piano-gold text-sm font-semibold">
              <Calendar size={14} />
              {new Date(session.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
            <div className="flex items-center gap-3">
               <span className={`text-xs px-2 py-1 rounded-full border ${
                session.mood === 'great' ? 'border-green-500/50 text-green-400' :
                session.mood === 'good' ? 'border-blue-500/50 text-blue-400' :
                session.mood === 'frustrated' || session.mood === 'bad' ? 'border-red-500/50 text-red-400' :
                'border-gray-500/50 text-gray-400'
              }`}>
                {labels.moods[session.mood]}
              </span>
              <button 
                onClick={() => {
                    if (window.confirm(labels.common.confirmDelete)) {
                        onDelete(session.id);
                    }
                }}
                className="text-gray-600 hover:text-red-400 transition-colors"
                title={labels.common.delete}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-6 mb-3">
             <div className="flex items-center gap-2 text-white">
                <Clock size={16} className="text-gray-500" />
                <span className="font-mono text-lg">{session.durationMinutes} {labels.stats.min}</span>
             </div>
             {session.pieces.length > 0 && (
               <div className="flex items-start gap-2 text-gray-300">
                  <Music size={16} className="text-gray-500 mt-1" />
                  <span className="italic">{session.pieces.join(', ')}</span>
               </div>
             )}
          </div>

          {session.notes && (
            <div className="bg-piano-black/50 p-3 rounded-lg text-gray-400 text-sm mb-3">
              "{session.notes}"
            </div>
          )}

          {session.aiFeedback ? (
            <div className="mt-3 pl-3 border-l-2 border-piano-gold">
               <p className="text-xs text-piano-gold mb-1 font-bold uppercase tracking-wider">{labels.history.coachFeedback}</p>
               <p className="text-sm text-gray-300 whitespace-pre-wrap">{session.aiFeedback}</p>
            </div>
          ) : (
            <button 
              onClick={() => onGetFeedback(session)}
              className="mt-2 text-xs flex items-center gap-1 text-piano-gold hover:underline"
            >
              <MessageSquare size={12} />
              {labels.history.getFeedback}
            </button>
          )}
        </div>
      ))}
    </div>
  );
};

export default SessionList;
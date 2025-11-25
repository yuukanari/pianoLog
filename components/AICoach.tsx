import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { generateWeeklyAnalysis } from '../services/gemini';
import { PracticeSession, Language } from '../types';
import { Labels } from '../services/i18n';

interface AICoachProps {
  sessions: PracticeSession[];
  labels: Labels;
  language: Language;
}

const AICoach: React.FC<AICoachProps> = ({ sessions, labels, language }) => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    setLoading(true);
    const result = await generateWeeklyAnalysis(sessions, language);
    setAnalysis(result);
    setLoading(false);
  };

  return (
    <div className="bg-gradient-to-br from-piano-dark to-black border border-piano-gold/30 rounded-2xl p-6 relative overflow-hidden">
      {/* Decorative background element */}
      <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-piano-gold/10 rounded-full blur-3xl"></div>

      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-piano-gold rounded-lg text-piano-black">
            <Sparkles size={24} />
          </div>
          <h2 className="text-2xl font-serif text-white">{labels.coach.subtitle}</h2>
        </div>
        
        <p className="text-gray-400 mb-6 max-w-lg">
          {labels.coach.desc}
        </p>

        {!analysis && !loading && (
          <button 
            onClick={handleAnalyze}
            className="px-6 py-3 bg-piano-gold hover:bg-white text-piano-black font-bold rounded-lg transition-all shadow-lg shadow-piano-gold/20 flex items-center gap-2"
          >
            <Sparkles size={18} />
            {labels.coach.analyze}
          </button>
        )}

        {loading && (
          <div className="flex items-center gap-3 text-piano-gold animate-pulse">
            <Sparkles size={20} className="animate-spin" />
            <span>{labels.coach.analyzing}</span>
          </div>
        )}

        {analysis && (
          <div className="animate-fade-in mt-4 bg-piano-black/40 backdrop-blur-sm p-6 rounded-xl border border-piano-gray/50">
            <h3 className="text-lg font-bold text-piano-gold mb-3">{labels.coach.report}</h3>
            <div className="prose prose-invert prose-sm max-w-none text-gray-200 whitespace-pre-wrap leading-relaxed">
              {analysis}
            </div>
            <button 
                onClick={() => setAnalysis(null)}
                className="mt-6 text-xs text-gray-500 hover:text-white underline"
            >
                {labels.coach.clear}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AICoach;
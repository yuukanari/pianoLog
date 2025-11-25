import React, { useState, useEffect } from 'react';
import { LayoutDashboard, History, BarChart2, MessageCircle, Music, BookOpen, Globe } from 'lucide-react';
import { PracticeSession, ViewState, UserStats, RepertoireItem, Language } from './types';
import * as Storage from './services/storage';
import * as Gemini from './services/gemini';
import { translations } from './services/i18n';

// Components
import Timer from './components/Timer';
import SessionList from './components/SessionList';
import Analytics from './components/Analytics';
import AICoach from './components/AICoach';
import RepertoireList from './components/RepertoireList';

const App: React.FC = () => {
  const [sessions, setSessions] = useState<PracticeSession[]>([]);
  const [repertoire, setRepertoire] = useState<RepertoireItem[]>([]);
  const [view, setView] = useState<ViewState>(ViewState.DASHBOARD);
  const [selectedPieceId, setSelectedPieceId] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>('en'); // Default to 'en' until loaded
  const [stats, setStats] = useState<UserStats>({
    totalSessions: 0,
    totalMinutes: 0,
    currentStreak: 0,
    lastPracticeDate: null
  });

  // Load data on mount
  useEffect(() => {
    setSessions(Storage.getSessions());
    setRepertoire(Storage.getRepertoire());
    setLanguage(Storage.getLanguage());
  }, []);

  // Update stats whenever sessions change
  useEffect(() => {
    setStats(Storage.calculateStats(sessions));
  }, [sessions]);

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    Storage.saveLanguage(lang);
  };

  const labels = translations[language];

  const handleSaveSession = (sessionData: Omit<PracticeSession, 'id'>) => {
    const newSession: PracticeSession = {
      ...sessionData,
      id: crypto.randomUUID(),
    };
    const updatedSessions = Storage.saveSession(newSession);
    setSessions(updatedSessions);
    // Clear selection after save
    setSelectedPieceId(null);
  };

  const handleDeleteSession = (id: string) => {
    if (window.confirm(labels.common.confirmDelete)) {
      const updatedSessions = Storage.deleteSession(id);
      setSessions(updatedSessions);
    }
  };

  const handleGetFeedback = async (session: PracticeSession) => {
    const feedback = await Gemini.generateFeedback(session, language);
    const updatedSession = { ...session, aiFeedback: feedback };
    const updatedSessions = Storage.updateSession(updatedSession);
    setSessions(updatedSessions);
  };

  // Repertoire Handlers
  const handleSaveRepertoireItem = (item: RepertoireItem) => {
    const updated = Storage.saveRepertoireItem(item);
    setRepertoire(updated);
  };

  const handleDeleteRepertoireItem = (id: string) => {
    const updated = Storage.deleteRepertoireItem(id);
    setRepertoire(updated);
  };

  const handlePracticePiece = (item: RepertoireItem) => {
    setSelectedPieceId(item.id);
    setView(ViewState.DASHBOARD);
  };

  // Sort sessions by date desc for display
  const sortedSessions = [...sessions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="min-h-screen bg-piano-black text-gray-200 font-sans selection:bg-piano-gold selection:text-piano-black">
      
      {/* Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-piano-dark/95 backdrop-blur border-t border-piano-gray/50 z-50 md:top-0 md:bottom-auto md:border-t-0 md:border-b">
        <div className="max-w-5xl mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            
            {/* Logo */}
            <div className="hidden md:flex items-center gap-2 text-piano-gold font-serif text-xl font-bold tracking-tight">
              <div className="w-8 h-8 bg-piano-gold text-piano-black flex items-center justify-center rounded-lg">
                <Music size={20} />
              </div>
              PianoLog AI
            </div>

            {/* Desktop Lang Switcher */}
            <div className="hidden md:flex items-center gap-2 mr-6 text-sm">
                <button 
                  onClick={() => handleSetLanguage('en')} 
                  className={`px-2 py-1 rounded transition-colors ${language === 'en' ? 'text-piano-gold font-bold' : 'text-gray-500 hover:text-white'}`}
                >
                  EN
                </button>
                <span className="text-gray-600">/</span>
                <button 
                  onClick={() => handleSetLanguage('ja')} 
                  className={`px-2 py-1 rounded transition-colors ${language === 'ja' ? 'text-piano-gold font-bold' : 'text-gray-500 hover:text-white'}`}
                >
                  JP
                </button>
            </div>

            {/* Nav Links */}
            <div className="flex w-full md:w-auto justify-between md:justify-end md:gap-6">
              <button 
                onClick={() => setView(ViewState.DASHBOARD)}
                className={`flex flex-col md:flex-row items-center gap-1 text-xs md:text-sm font-medium transition-colors ${view === ViewState.DASHBOARD ? 'text-piano-gold' : 'text-gray-500 hover:text-gray-300'}`}
              >
                <LayoutDashboard size={20} />
                <span className="md:inline hidden">{labels.nav.practice}</span>
                <span className="md:hidden">{labels.nav.practice}</span>
              </button>

              <button 
                onClick={() => setView(ViewState.REPERTOIRE)}
                className={`flex flex-col md:flex-row items-center gap-1 text-xs md:text-sm font-medium transition-colors ${view === ViewState.REPERTOIRE ? 'text-piano-gold' : 'text-gray-500 hover:text-gray-300'}`}
              >
                <BookOpen size={20} />
                <span>{labels.nav.songs}</span>
              </button>

              <button 
                onClick={() => setView(ViewState.HISTORY)}
                className={`flex flex-col md:flex-row items-center gap-1 text-xs md:text-sm font-medium transition-colors ${view === ViewState.HISTORY ? 'text-piano-gold' : 'text-gray-500 hover:text-gray-300'}`}
              >
                <History size={20} />
                <span>{labels.nav.history}</span>
              </button>

              <button 
                onClick={() => setView(ViewState.ANALYTICS)}
                className={`flex flex-col md:flex-row items-center gap-1 text-xs md:text-sm font-medium transition-colors ${view === ViewState.ANALYTICS ? 'text-piano-gold' : 'text-gray-500 hover:text-gray-300'}`}
              >
                <BarChart2 size={20} />
                <span>{labels.nav.stats}</span>
              </button>

              <button 
                onClick={() => setView(ViewState.COACH)}
                className={`flex flex-col md:flex-row items-center gap-1 text-xs md:text-sm font-medium transition-colors ${view === ViewState.COACH ? 'text-piano-gold' : 'text-gray-500 hover:text-gray-300'}`}
              >
                <MessageCircle size={20} />
                <span>{labels.nav.coach}</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="pt-6 pb-24 md:pt-24 md:pb-12 px-4 max-w-3xl mx-auto">
        
        {/* Mobile Header with Language Switcher */}
        <div className="md:hidden flex flex-col items-center gap-4 mb-8">
            <div className="flex items-center gap-2 text-piano-gold font-serif text-2xl font-bold">
                <Music size={24} /> PianoLog AI
            </div>
            <div className="flex items-center gap-2 text-xs bg-piano-dark rounded-full px-3 py-1 border border-piano-gray/30">
                <Globe size={12} className="text-gray-500"/>
                <button 
                  onClick={() => handleSetLanguage('en')} 
                  className={`transition-colors ${language === 'en' ? 'text-piano-gold font-bold' : 'text-gray-500'}`}
                >
                  English
                </button>
                <span className="text-gray-600">|</span>
                <button 
                  onClick={() => handleSetLanguage('ja')} 
                  className={`transition-colors ${language === 'ja' ? 'text-piano-gold font-bold' : 'text-gray-500'}`}
                >
                  日本語
                </button>
            </div>
        </div>

        {view === ViewState.DASHBOARD && (
          <div className="space-y-8 animate-fade-in">
            {/* Stats Overview */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="bg-piano-dark p-4 rounded-xl border border-piano-gray/30">
                <div className="text-gray-400 text-xs uppercase tracking-wider mb-1">{labels.dashboard.streak}</div>
                <div className="text-2xl font-serif text-white flex items-baseline gap-1">
                  {stats.currentStreak} <span className="text-sm font-sans text-gray-500">{labels.dashboard.days}</span>
                </div>
              </div>
              <div className="bg-piano-dark p-4 rounded-xl border border-piano-gray/30">
                <div className="text-gray-400 text-xs uppercase tracking-wider mb-1">{labels.dashboard.totalTime}</div>
                <div className="text-2xl font-serif text-white flex items-baseline gap-1">
                  {Math.round(stats.totalMinutes / 60 * 10) / 10} <span className="text-sm font-sans text-gray-500">{labels.dashboard.hrs}</span>
                </div>
              </div>
              <div className="col-span-2 md:col-span-1 bg-piano-dark p-4 rounded-xl border border-piano-gray/30">
                 <div className="text-gray-400 text-xs uppercase tracking-wider mb-1">{labels.dashboard.sessions}</div>
                 <div className="text-2xl font-serif text-white">{stats.totalSessions}</div>
              </div>
            </div>

            {/* Active Timer */}
            <div className="bg-gradient-to-b from-piano-dark to-[#222] rounded-3xl p-8 border border-piano-gray/20 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-piano-gold to-transparent opacity-50"></div>
              <Timer 
                onSave={handleSaveSession} 
                repertoire={repertoire}
                preselectedPieceId={selectedPieceId}
                labels={labels}
              />
            </div>

            {/* Recent Activity */}
            {sortedSessions.length > 0 && (
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-serif text-white">{labels.dashboard.recentActivity}</h3>
                  <button onClick={() => setView(ViewState.HISTORY)} className="text-sm text-piano-gold hover:underline">{labels.dashboard.viewAll}</button>
                </div>
                <SessionList 
                  sessions={sortedSessions.slice(0, 2)} 
                  onDelete={handleDeleteSession}
                  onGetFeedback={handleGetFeedback}
                  labels={labels}
                />
              </div>
            )}
          </div>
        )}

        {view === ViewState.REPERTOIRE && (
            <div className="animate-fade-in">
                <RepertoireList 
                    items={repertoire}
                    onSave={handleSaveRepertoireItem}
                    onDelete={handleDeleteRepertoireItem}
                    onPractice={handlePracticePiece}
                    labels={labels}
                />
            </div>
        )}

        {view === ViewState.HISTORY && (
          <div className="animate-fade-in">
            <h2 className="text-3xl font-serif text-white mb-6">{labels.history.title}</h2>
            <SessionList 
              sessions={sortedSessions} 
              onDelete={handleDeleteSession}
              onGetFeedback={handleGetFeedback}
              labels={labels}
            />
          </div>
        )}

        {view === ViewState.ANALYTICS && (
          <div className="animate-fade-in">
             <h2 className="text-3xl font-serif text-white mb-6">{labels.stats.title}</h2>
             <Analytics sessions={sessions} labels={labels} />
          </div>
        )}

        {view === ViewState.COACH && (
          <div className="animate-fade-in">
             <h2 className="text-3xl font-serif text-white mb-6">{labels.coach.title}</h2>
             <AICoach sessions={sessions} labels={labels} language={language} />
             
             <div className="mt-8">
               <h3 className="text-xl font-serif text-white mb-4">{labels.coach.recent}</h3>
               <SessionList 
                  sessions={sortedSessions.filter(s => !!s.aiFeedback)}
                  onDelete={handleDeleteSession}
                  onGetFeedback={handleGetFeedback}
                  labels={labels}
                />
                {sortedSessions.filter(s => !!s.aiFeedback).length === 0 && (
                  <p className="text-gray-500 italic">{labels.coach.noFeedback}</p>
                )}
             </div>
          </div>
        )}

      </main>
    </div>
  );
};

export default App;
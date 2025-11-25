import { PracticeSession, UserStats, RepertoireItem, Language } from '../types';

const SESSIONS_KEY = 'pianolog_sessions';
const REPERTOIRE_KEY = 'pianolog_repertoire';
const LANG_KEY = 'pianolog_language';

// --- Language ---
export const getLanguage = (): Language => {
  try {
    return (localStorage.getItem(LANG_KEY) as Language) || 'en';
  } catch (e) {
    return 'en';
  }
};

export const saveLanguage = (lang: Language) => {
  localStorage.setItem(LANG_KEY, lang);
};

// --- Sessions ---

export const getSessions = (): PracticeSession[] => {
  try {
    const data = localStorage.getItem(SESSIONS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Failed to load sessions", e);
    return [];
  }
};

export const saveSession = (session: PracticeSession): PracticeSession[] => {
  const sessions = getSessions();
  const newSessions = [session, ...sessions];
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(newSessions));
  return newSessions;
};

export const updateSession = (updatedSession: PracticeSession): PracticeSession[] => {
  const sessions = getSessions();
  const newSessions = sessions.map(s => s.id === updatedSession.id ? updatedSession : s);
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(newSessions));
  return newSessions;
};

export const deleteSession = (id: string): PracticeSession[] => {
  const sessions = getSessions();
  const newSessions = sessions.filter(s => s.id !== id);
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(newSessions));
  return newSessions;
};

// --- Repertoire ---

export const getRepertoire = (): RepertoireItem[] => {
  try {
    const data = localStorage.getItem(REPERTOIRE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Failed to load repertoire", e);
    return [];
  }
};

export const saveRepertoireItem = (item: RepertoireItem): RepertoireItem[] => {
  const items = getRepertoire();
  // Check if update or new
  const index = items.findIndex(i => i.id === item.id);
  let newItems;
  if (index >= 0) {
    newItems = [...items];
    newItems[index] = item;
  } else {
    newItems = [item, ...items];
  }
  localStorage.setItem(REPERTOIRE_KEY, JSON.stringify(newItems));
  return newItems;
};

export const deleteRepertoireItem = (id: string): RepertoireItem[] => {
  const items = getRepertoire();
  const newItems = items.filter(i => i.id !== id);
  localStorage.setItem(REPERTOIRE_KEY, JSON.stringify(newItems));
  return newItems;
};

// --- Stats ---

export const calculateStats = (sessions: PracticeSession[]): UserStats => {
  const totalSessions = sessions.length;
  const totalMinutes = sessions.reduce((acc, curr) => acc + curr.durationMinutes, 0);
  
  // Calculate Streak
  // Sort by date descending
  const sorted = [...sessions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  if (sorted.length === 0) {
    return { totalSessions, totalMinutes, currentStreak: 0, lastPracticeDate: null };
  }

  let streak = 0;
  const today = new Date();
  today.setHours(0,0,0,0);
  
  const lastDate = new Date(sorted[0].date);
  lastDate.setHours(0,0,0,0);
  
  // If last practice was before yesterday, streak is broken (unless it is today)
  const diffTime = Math.abs(today.getTime() - lastDate.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 

  if (diffDays > 1) {
    streak = 0;
  } else {
    // Check consecutive days backwards
    streak = 1;
    for (let i = 0; i < sorted.length - 1; i++) {
        const curr = new Date(sorted[i].date);
        const next = new Date(sorted[i+1].date);
        curr.setHours(0,0,0,0);
        next.setHours(0,0,0,0);
        
        const dTime = Math.abs(curr.getTime() - next.getTime());
        const dDays = Math.ceil(dTime / (1000 * 60 * 60 * 24));
        
        if (dDays === 1) {
            streak++;
        } else if (dDays === 0) {
            // Same day, continue
            continue;
        } else {
            break;
        }
    }
  }

  return {
    totalSessions,
    totalMinutes,
    currentStreak: streak,
    lastPracticeDate: sorted[0].date
  };
};
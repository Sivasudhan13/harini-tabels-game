
import React, { useState, useEffect } from 'react';
import { Login } from './components/Login';
import { GameLevel } from './components/GameLevel';
import { User, Achievement } from './types';
import { apiService } from './services/apiService';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [activeLevel, setActiveLevel] = useState<number | null>(null);
  const [showPraise, setShowPraise] = useState<{ message: string; score: number } | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('harini_math_quest_user');
    if (saved) setUser(JSON.parse(saved));
  }, []);

  const handleLogin = async (name: string) => {
    try {
      const userData = await apiService.login(name);
      const newUser = { ...userData, isLoggedIn: true };
      setUser(newUser);
      localStorage.setItem('harini_math_quest_user', JSON.stringify(newUser));
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  const handleLevelComplete = async (score: number, praise: string) => {
    if (!user || !user._id) return;
    
    const nextLevel = (activeLevel || 1) + 1;
    const updatedUser = {
      ...user,
      currentLevel: Math.max(user.currentLevel, nextLevel),
      totalPoints: user.totalPoints + score
    };
    
    try {
      await apiService.updateUser(user._id, {
        currentLevel: updatedUser.currentLevel,
        totalPoints: updatedUser.totalPoints,
        strikes: updatedUser.strikes
      });
      
      await apiService.saveLevel(user._id, activeLevel || 1, score);
      
      setUser(updatedUser);
      localStorage.setItem('harini_math_quest_user', JSON.stringify(updatedUser));
      setShowPraise({ message: praise, score });
      setActiveLevel(null);
    } catch (error) {
      console.error('Failed to save progress:', error);
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('harini_math_quest_user');
  };

  if (!user) return <Login onLogin={handleLogin} />;

  if (activeLevel) {
    return (
      <GameLevel 
        level={activeLevel} 
        onComplete={handleLevelComplete} 
        onQuit={() => setActiveLevel(null)} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b px-6 py-4 sticky top-0 z-30 flex justify-between items-center shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-rose-500 rounded-full flex items-center justify-center text-white font-bold">H</div>
          <div>
            <h1 className="font-bold text-gray-800 leading-none">Welcome back, {user.name}!</h1>
            <p className="text-xs text-rose-500 font-medium mt-1">Sivasudhan's World Class Mathlete</p>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Score</p>
            <p className="text-xl font-black text-rose-600">{user.totalPoints.toLocaleString()}</p>
          </div>
          <button onClick={handleLogout} className="text-gray-400 hover:text-rose-500 p-2">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
          </button>
        </div>
      </header>

      {/* Main Map */}
      <main className="flex-grow p-6 max-w-5xl mx-auto w-full">
        <div className="mb-10 text-center">
          <h2 className="text-4xl font-black text-gray-800 mb-2">Select a Level</h2>
          <p className="text-gray-500">Solve 100 levels to become the Ultimate Master!</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {Array.from({ length: 100 }).map((_, i) => {
            const levelNum = i + 1;
            const isUnlocked = levelNum <= user.currentLevel;
            const isCompleted = levelNum < user.currentLevel;

            return (
              <button
                key={levelNum}
                disabled={!isUnlocked}
                onClick={() => setActiveLevel(levelNum)}
                className={`
                  relative h-32 rounded-2xl flex flex-col items-center justify-center transition transform active:scale-95 border-b-4
                  ${isUnlocked 
                    ? (isCompleted ? 'bg-green-50 border-green-200 text-green-700' : 'bg-white border-rose-200 shadow-lg text-rose-600 hover:-translate-y-1') 
                    : 'bg-gray-100 border-gray-200 text-gray-300 opacity-50 cursor-not-allowed'}
                `}
              >
                {!isUnlocked && <svg className="w-5 h-5 mb-1" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" /></svg>}
                <span className="text-sm font-bold opacity-60 uppercase">Level</span>
                <span className="text-3xl font-black">{levelNum}</span>
                {isCompleted && (
                  <div className="absolute top-2 right-2 text-green-500">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </main>

      {/* Praise Modal */}
      {showPraise && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full text-center shadow-2xl animate-bounce-in">
            <div className="text-6xl mb-6">🎉</div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">Great Job, Harini!</h3>
            <div className="bg-rose-50 text-rose-600 font-black text-xl py-2 px-4 rounded-full inline-block mb-6">
              +{showPraise.score} Points
            </div>
            <div className="bg-indigo-50 p-6 rounded-2xl italic text-gray-700 border border-indigo-100 mb-8 relative">
              <svg className="w-8 h-8 text-indigo-200 absolute -top-4 -left-2" fill="currentColor" viewBox="0 0 20 20"><path d="M14.017 21L14.017 18C14.017 16.8954 14.9124 16 16.017 16H19.017V21H14.017ZM14.017 15V10H19.017V15H14.017ZM5.017 21L5.017 18C5.017 16.8954 5.91243 16 7.017 16H10.017V21H5.017ZM5.017 15V10H10.017V15H5.017ZM0 21V10H10.017V21H0ZM10.017 0V10H20.034V0H10.017ZM0 0V10H10.017V0H0Z" /></svg>
              <p className="text-lg leading-relaxed">"{showPraise.message}"</p>
              <p className="mt-2 text-sm font-bold text-rose-500">— Sivasudhan</p>
            </div>
            <button 
              onClick={() => setShowPraise(null)}
              className="w-full bg-rose-500 text-white py-4 rounded-2xl font-bold text-lg hover:bg-rose-600 transition shadow-lg"
            >
              Continue Quest
            </button>
          </div>
        </div>
      )}

      {/* Footer Info */}
      <footer className="p-8 text-center text-gray-400 text-sm">
        Built with ❤️ by Sivasudhan for Harini
      </footer>
    </div>
  );
};

export default App;

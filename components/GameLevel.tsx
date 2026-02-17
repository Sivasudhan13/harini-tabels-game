
import React, { useState, useEffect, useCallback } from 'react';
import { GameType, Question } from '../types';
import { RoughSheet } from './RoughSheet';
import { getPersonalizedPraise } from '../services/geminiService';

interface GameLevelProps {
  level: number;
  onComplete: (score: number, praise: string) => void;
  onQuit: () => void;
}

export const GameLevel: React.FC<GameLevelProps> = ({ level, onComplete, onQuit }) => {
  const [timeLeft, setTimeLeft] = useState(60);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isAnswering, setIsAnswering] = useState(false);

  const generateQuestions = useCallback(() => {
    const qList: Question[] = [];
    const count = 5 + Math.floor(level / 10); // More questions for higher levels
    
    for (let i = 0; i < count; i++) {
      let type: GameType = 'TABLES';
      const rand = Math.random();
      if (rand > 0.66) type = 'ROOTS';
      else if (rand > 0.33) type = 'CUBES';

      let text = '';
      let answer = 0;
      
      if (type === 'TABLES') {
        const factor1 = Math.floor(Math.random() * (10 + level / 2)) + 2;
        const factor2 = Math.floor(Math.random() * (10 + level / 5)) + 2;
        text = `${factor1} × ${factor2}`;
        answer = factor1 * factor2;
      } else if (type === 'ROOTS') {
        const num = Math.floor(Math.random() * (10 + level)) + 1;
        text = `√${num * num}`;
        answer = num;
      } else {
        const num = Math.floor(Math.random() * (5 + level / 4)) + 1;
        text = `∛${num * num * num}`;
        answer = num;
      }

      const options = [answer];
      while (options.length < 4) {
        const offset = Math.floor(Math.random() * 20) - 10;
        const fake = Math.abs(answer + (offset === 0 ? 5 : offset));
        if (!options.includes(fake)) options.push(fake);
      }
      
      qList.push({
        text,
        answer,
        options: options.sort(() => Math.random() - 0.5)
      });
    }
    setQuestions(qList);
  }, [level]);

  useEffect(() => {
    generateQuestions();
  }, [generateQuestions]);

  useEffect(() => {
    if (timeLeft <= 0) {
      handleComplete();
      return;
    }
    const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const handleComplete = async () => {
    const finalScore = score + (timeLeft * 2);
    const praise = await getPersonalizedPraise(level);
    onComplete(finalScore, praise);
  };

  const handleAnswer = (ans: number) => {
    if (isAnswering) return;
    setIsAnswering(true);
    setSelectedAnswer(ans);

    setTimeout(() => {
      if (ans === questions[currentQuestionIdx].answer) {
        setScore(prev => prev + 100);
      }
      
      if (currentQuestionIdx + 1 < questions.length) {
        setCurrentQuestionIdx(prev => prev + 1);
        setSelectedAnswer(null);
        setIsAnswering(false);
      } else {
        handleComplete();
      }
    }, 600);
  };

  if (questions.length === 0) return <div>Loading...</div>;

  const currentQ = questions[currentQuestionIdx];

  return (
    <div className="min-h-screen bg-rose-50 p-4 flex flex-col items-center">
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-3 gap-6 flex-grow">
        {/* Left Side: Game Panel */}
        <div className="lg:col-span-2 flex flex-col space-y-6">
          <div className="bg-white rounded-2xl shadow-xl p-6 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gray-100">
              <div 
                className="h-full bg-rose-500 transition-all duration-1000" 
                style={{ width: `${(timeLeft / 60) * 100}%` }}
              />
            </div>
            
            <div className="flex justify-between items-center mb-8 pt-2">
              <div className="flex items-center space-x-2">
                <span className="bg-rose-100 text-rose-700 font-bold px-3 py-1 rounded-full text-sm">LEVEL {level}</span>
                <span className="text-gray-400">Question {currentQuestionIdx + 1} of {questions.length}</span>
              </div>
              <div className="text-2xl font-bold text-rose-600">
                {timeLeft}s
              </div>
            </div>

            <div className="text-center py-12">
              <h2 className="text-6xl md:text-8xl font-black text-gray-800 mb-12 select-none animate-pulse">
                {currentQ.text}
              </h2>

              <div className="grid grid-cols-2 gap-4">
                {currentQ.options.map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => handleAnswer(opt)}
                    disabled={isAnswering}
                    className={`
                      py-6 text-2xl font-bold rounded-xl shadow-md transform transition active:scale-95
                      ${selectedAnswer === opt 
                        ? (opt === currentQ.answer ? 'bg-green-500 text-white' : 'bg-red-500 text-white')
                        : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-2 border-indigo-200'}
                    `}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8 flex justify-between items-center">
              <div className="text-lg font-medium text-gray-600">
                Score: <span className="text-rose-600 font-bold">{score}</span>
              </div>
              <button onClick={onQuit} className="text-gray-400 hover:text-gray-600 font-medium">Quit Session</button>
            </div>
          </div>
        </div>

        {/* Right Side: Rough Sheet */}
        <div className="lg:col-span-1 h-full">
           <RoughSheet />
        </div>
      </div>
    </div>
  );
};

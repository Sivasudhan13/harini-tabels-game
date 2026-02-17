
export type GameType = 'TABLES' | 'ROOTS' | 'CUBES';

export interface LevelData {
  id: number;
  unlocked: boolean;
  completed: boolean;
  highScore: number;
}

export interface Question {
  text: string;
  answer: number;
  options: number[];
}

export interface User {
  _id?: string;
  name: string;
  isLoggedIn: boolean;
  currentLevel: number;
  totalPoints: number;
  strikes: number;
}

export interface Achievement {
  id: string;
  title: string;
  message: string;
  unlockedAt: number;
}

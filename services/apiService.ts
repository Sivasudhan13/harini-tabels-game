const API_URL = 'http://localhost:3001/api';

export interface UserData {
  _id?: string;
  name: string;
  currentLevel: number;
  totalPoints: number;
  strikes: number;
}

export const apiService = {
  async login(name: string): Promise<UserData> {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name })
    });
    return response.json();
  },

  async getUser(name: string): Promise<UserData> {
    const response = await fetch(`${API_URL}/users/${name}`);
    return response.json();
  },

  async updateUser(userId: string, data: Partial<UserData>): Promise<UserData> {
    const response = await fetch(`${API_URL}/users/${userId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return response.json();
  },

  async saveLevel(userId: string, levelNumber: number, score: number) {
    const response = await fetch(`${API_URL}/levels`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, levelNumber, score })
    });
    return response.json();
  },

  async getUserLevels(userId: string) {
    const response = await fetch(`${API_URL}/levels/${userId}`);
    return response.json();
  }
};

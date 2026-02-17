import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import User from './models/User.js';
import Level from './models/Level.js';

const app = express();
app.use(cors());
app.use(express.json());

// Connect to MongoDB
const MONGODB_URI = 'mongodb+srv://sivasudhan87_db_user:uT5v1fg6ZjLYN2yU@cluster0.w8o3tka.mongodb.net/math-quest?retryWrites=true&w=majority';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Login/Register user
app.post('/api/auth/login', async (req, res) => {
  try {
    const { name } = req.body;
    let user = await User.findOne({ name });
    
    if (!user) {
      user = new User({ name });
      await user.save();
    } else {
      user.lastLogin = new Date();
      await user.save();
    }
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user profile
app.get('/api/users/:name', async (req, res) => {
  try {
    const user = await User.findOne({ name: req.params.name });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update user progress
app.put('/api/users/:id', async (req, res) => {
  try {
    const { currentLevel, totalPoints, strikes } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { currentLevel, totalPoints, strikes },
      { new: true }
    );
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Save level completion
app.post('/api/levels', async (req, res) => {
  try {
    const { userId, levelNumber, score } = req.body;
    
    let level = await Level.findOne({ userId, levelNumber });
    if (level) {
      level.score = Math.max(level.score, score);
      level.completed = true;
      level.completedAt = new Date();
    } else {
      level = new Level({ userId, levelNumber, score, completed: true, completedAt: new Date() });
    }
    
    await level.save();
    res.json(level);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user levels
app.get('/api/levels/:userId', async (req, res) => {
  try {
    const levels = await Level.find({ userId: req.params.userId });
    res.json(levels);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

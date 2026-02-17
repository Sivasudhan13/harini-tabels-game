# Setup Guide

## Running the Application

Both frontend and backend are now running:

### Frontend
- URL: http://localhost:3003
- Status: ✅ Running

### Backend API
- URL: http://localhost:3001
- Status: ✅ Running
- Database: ✅ Connected to MongoDB

## Features

The backend now stores:
- User login details (name, level, points)
- User strikes count
- Level completion data
- High scores per level

## API Integration

The frontend automatically syncs with the backend:
- Login creates/retrieves user from MongoDB
- Level completion saves to database
- Progress persists across sessions
- Strikes are tracked in the database

## Manual Commands

If you need to restart:

### Frontend
```bash
npm run dev
```

### Backend
```bash
cd backend
npm run dev
```

## Database Structure

### Users Collection
- name (unique identifier)
- currentLevel
- totalPoints
- strikes
- createdAt
- lastLogin

### Levels Collection
- userId (reference to user)
- levelNumber
- score
- completed
- completedAt

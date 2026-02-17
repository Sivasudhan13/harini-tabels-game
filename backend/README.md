# Math Quest Backend

Backend API for Harini's Math Quest game with MongoDB integration.

## Setup

1. Install dependencies:
```bash
cd backend
npm install
```

2. Start the server:
```bash
npm run dev
```

The server will run on http://localhost:3001

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login or register user
  - Body: `{ "name": "username" }`

### Users
- `GET /api/users/:name` - Get user by name
- `PUT /api/users/:id` - Update user progress
  - Body: `{ "currentLevel": 5, "totalPoints": 1000, "strikes": 2 }`

### Levels
- `POST /api/levels` - Save level completion
  - Body: `{ "userId": "id", "levelNumber": 1, "score": 500 }`
- `GET /api/levels/:userId` - Get all levels for a user

## Database Schema

### User
- name (String, unique)
- currentLevel (Number, default: 1)
- totalPoints (Number, default: 0)
- strikes (Number, default: 0)
- createdAt (Date)
- lastLogin (Date)

### Level
- userId (ObjectId, ref: User)
- levelNumber (Number)
- score (Number)
- completed (Boolean)
- completedAt (Date)

import mongoose from 'mongoose';

const levelSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  levelNumber: { type: Number, required: true },
  score: { type: Number, default: 0 },
  completed: { type: Boolean, default: false },
  completedAt: { type: Date }
});

levelSchema.index({ userId: 1, levelNumber: 1 }, { unique: true });

export default mongoose.model('Level', levelSchema);

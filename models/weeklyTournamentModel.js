import mongoose from 'mongoose';

const weeklyTournamentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Tournament title is required'],
      trim: true,
    },
    date: {
      type: Date,
      required: [true, 'Tournament date is required'],
    },
    link: {
      type: String,
      required: [true, 'Tournament link is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries on active tournaments
weeklyTournamentSchema.index({ isActive: 1, date: -1 });

const WeeklyTournament = mongoose.model('WeeklyTournament', weeklyTournamentSchema);

export default WeeklyTournament;
import mongoose from "mongoose";

const puzzleSchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      required: true,
      unique: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    fenNotation: {
      type: String,
      required: true,
      trim: true,
    },
    solution: {
      type: [String],
      required: true,
    },
    difficulty: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced", "Expert"],
      default: "Intermediate",
    },
    image: {
      type: String,
      default: "",
    },
    hints: {
      type: [String],
      default: [],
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

// Index for faster date queries
puzzleSchema.index({ date: 1 });

const Puzzle = mongoose.model("Puzzle", puzzleSchema);

export default Puzzle;
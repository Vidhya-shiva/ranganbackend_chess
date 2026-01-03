import Puzzle from "../models/puzzleModel.js";
import asyncHandler from "express-async-handler";

// @desc    Get today's puzzle
// @route   GET /api/puzzles/today
// @access  Public
export const getTodayPuzzle = asyncHandler(async (req, res) => {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  
  const endOfDay = new Date(today);
  endOfDay.setUTCHours(23, 59, 59, 999);

  console.log(`[getTodayPuzzle] Searching: ${today.toISOString()} to ${endOfDay.toISOString()}`);

  const puzzle = await Puzzle.findOne({
    date: { $gte: today, $lte: endOfDay },
    isActive: true,
  });

  console.log(`[getTodayPuzzle] Found:`, puzzle ? {
    id: puzzle._id,
    title: puzzle.title,
    fen: puzzle.fenNotation,
    solution: puzzle.solution
  } : "NOT FOUND");

  res.json({
    success: true,
    data: puzzle,
  });
});

// @desc    Get puzzle by date
// @route   GET /api/puzzles/date/:date
// @access  Public
export const getPuzzleByDate = asyncHandler(async (req, res) => {
  const { date } = req.params;
  
  const searchDate = new Date(date);
  searchDate.setUTCHours(0, 0, 0, 0);
  
  const endDate = new Date(searchDate);
  endDate.setUTCHours(23, 59, 59, 999);

  console.log(`[getPuzzleByDate] Date: ${date}`);
  console.log(`[getPuzzleByDate] Range: ${searchDate.toISOString()} to ${endDate.toISOString()}`);

  const puzzle = await Puzzle.findOne({
    date: { $gte: searchDate, $lte: endDate },
    isActive: true,
  });

  console.log(`[getPuzzleByDate] Found:`, puzzle ? {
    id: puzzle._id,
    fen: puzzle.fenNotation
  } : "NOT FOUND");

  res.json({
    success: true,
    data: puzzle,
  });
});

// @desc    Get all puzzles
// @route   GET /api/puzzles
// @access  Public
export const getPuzzles = asyncHandler(async (req, res) => {
  const puzzles = await Puzzle.find({ isActive: true }).sort({ date: -1 });
  res.json({
    success: true,
    data: puzzles,
  });
});

// @desc    Get puzzle by ID
// @route   GET /api/puzzles/:id
// @access  Public
export const getPuzzleById = asyncHandler(async (req, res) => {
  const puzzle = await Puzzle.findById(req.params.id);

  if (!puzzle) {
    res.status(404);
    throw new Error("Puzzle not found");
  }

  res.json({
    success: true,
    data: puzzle,
  });
});

// Helper function to parse solution
const parseSolution = (solution) => {
  if (Array.isArray(solution)) {
    return solution;
  }
  
  if (typeof solution === 'string') {
    return solution
      .trim()
      .split(/\s+/)
      .filter(move => move && !move.match(/^\d+\.$/));
  }
  
  return [];
};

// @desc    Create new puzzle
// @route   POST /api/puzzles
// @access  Private/Admin
export const createPuzzle = asyncHandler(async (req, res) => {
  const {
    date,
    title,
    description,
    fenNotation,
    solution,
    difficulty,
    image,
    hints,
    isActive,
  } = req.body;

  // Log incoming data
  console.log("[createPuzzle] Received data:", {
    title,
    fenNotation,
    solution,
    difficulty
  });

  // Validate FEN notation
  if (!fenNotation || typeof fenNotation !== 'string') {
    res.status(400);
    throw new Error("Valid FEN notation is required");
  }

  // Normalize date
  const puzzleDate = new Date(date);
  puzzleDate.setUTCHours(0, 0, 0, 0);

  // Check for existing puzzle
  const existingPuzzle = await Puzzle.findOne({
    date: {
      $gte: puzzleDate,
      $lte: new Date(puzzleDate.getTime() + 24 * 60 * 60 * 1000 - 1),
    },
  });

  if (existingPuzzle) {
    res.status(400);
    throw new Error("A puzzle already exists for this date");
  }

  // Parse solution using helper function
  const solutionArray = parseSolution(solution);

  if (solutionArray.length === 0) {
    res.status(400);
    throw new Error("Solution must contain at least one move");
  }

  console.log("[createPuzzle] Parsed solution:", solutionArray);

  const puzzle = await Puzzle.create({
    date: puzzleDate,
    title,
    description,
    fenNotation: fenNotation.trim(),
    solution: solutionArray,
    difficulty,
    image,
    hints: Array.isArray(hints) ? hints : [],
    isActive: isActive !== undefined ? isActive : true,
  });

  console.log("[createPuzzle] Created:", {
    id: puzzle._id,
    fen: puzzle.fenNotation,
    solution: puzzle.solution
  });

  res.status(201).json({
    success: true,
    data: puzzle,
  });
});

// @desc    Update puzzle
// @route   PUT /api/puzzles/:id
// @access  Private/Admin
export const updatePuzzle = asyncHandler(async (req, res) => {
  const puzzle = await Puzzle.findById(req.params.id);

  if (!puzzle) {
    res.status(404);
    throw new Error("Puzzle not found");
  }

  console.log("[updatePuzzle] Before update:", {
    id: puzzle._id,
    fen: puzzle.fenNotation,
    solution: puzzle.solution
  });

  // Date conflict check
  if (req.body.date && req.body.date !== puzzle.date.toISOString()) {
    const puzzleDate = new Date(req.body.date);
    puzzleDate.setUTCHours(0, 0, 0, 0);
    
    const existingPuzzle = await Puzzle.findOne({
      _id: { $ne: req.params.id },
      date: {
        $gte: puzzleDate,
        $lte: new Date(puzzleDate.getTime() + 24 * 60 * 60 * 1000 - 1),
      },
    });

    if (existingPuzzle) {
      res.status(400);
      throw new Error("A puzzle already exists for this date");
    }
  }

  // Parse solution using helper function
  if (req.body.solution) {
    req.body.solution = parseSolution(req.body.solution);
    
    if (req.body.solution.length === 0) {
      res.status(400);
      throw new Error("Solution must contain at least one move");
    }
  }

  // Trim FEN
  if (req.body.fenNotation) {
    req.body.fenNotation = req.body.fenNotation.trim();
  }

  console.log("[updatePuzzle] Update data:", {
    fen: req.body.fenNotation,
    solution: req.body.solution
  });

  const updatedPuzzle = await Puzzle.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  console.log("[updatePuzzle] After update:", {
    id: updatedPuzzle._id,
    fen: updatedPuzzle.fenNotation,
    solution: updatedPuzzle.solution
  });

  res.json({
    success: true,
    data: updatedPuzzle,
  });
});

// @desc    Delete puzzle
// @route   DELETE /api/puzzles/:id
// @access  Private/Admin
export const deletePuzzle = asyncHandler(async (req, res) => {
  const puzzle = await Puzzle.findById(req.params.id);

  if (!puzzle) {
    res.status(404);
    throw new Error("Puzzle not found");
  }

  await puzzle.deleteOne();

  res.json({
    success: true,
    message: "Puzzle deleted successfully",
  });
});
import WeeklyTournament from '../models/weeklyTournamentModel.js';

// @desc    Get all weekly tournaments
// @route   GET /api/weekly-tournaments
// @access  Public
export const getAllWeeklyTournaments = async (req, res) => {
  try {
    const { status } = req.query;
    
    let query = {};
    if (status === 'active') {
      query.isActive = true;
    } else if (status === 'inactive') {
      query.isActive = false;
    }

    const tournaments = await WeeklyTournament.find(query).sort({ date: -1 });
    
    res.status(200).json({
      success: true,
      count: tournaments.length,
      data: tournaments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch weekly tournaments',
      error: error.message,
    });
  }
};

// @desc    Get active/upcoming weekly tournament
// @route   GET /api/weekly-tournaments/active
// @access  Public
export const getActiveWeeklyTournament = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Find active tournament that is today or in the future
    const tournament = await WeeklyTournament.findOne({
      isActive: true,
      date: { $gte: today },
    }).sort({ date: 1 });

    if (!tournament) {
      return res.status(404).json({
        success: false,
        message: 'No active weekly tournament found',
      });
    }

    res.status(200).json({
      success: true,
      data: tournament,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch active weekly tournament',
      error: error.message,
    });
  }
};

// @desc    Get single weekly tournament by ID
// @route   GET /api/weekly-tournaments/:id
// @access  Public
export const getWeeklyTournamentById = async (req, res) => {
  try {
    const tournament = await WeeklyTournament.findById(req.params.id);

    if (!tournament) {
      return res.status(404).json({
        success: false,
        message: 'Weekly tournament not found',
      });
    }

    res.status(200).json({
      success: true,
      data: tournament,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch weekly tournament',
      error: error.message,
    });
  }
};

// @desc    Create new weekly tournament
// @route   POST /api/weekly-tournaments
// @access  Private/Admin
export const createWeeklyTournament = async (req, res) => {
  try {
    const { title, date, link, description, isActive } = req.body;

    // Validation
    if (!title || !date || !link) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, date, and link',
      });
    }

    const tournament = await WeeklyTournament.create({
      title,
      date,
      link,
      description: description || '',
      isActive: isActive !== undefined ? isActive : true,
    });

    res.status(201).json({
      success: true,
      message: 'Weekly tournament created successfully',
      data: tournament,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create weekly tournament',
      error: error.message,
    });
  }
};

// @desc    Update weekly tournament
// @route   PUT /api/weekly-tournaments/:id
// @access  Private/Admin
export const updateWeeklyTournament = async (req, res) => {
  try {
    const { title, date, link, description, isActive } = req.body;

    const tournament = await WeeklyTournament.findById(req.params.id);

    if (!tournament) {
      return res.status(404).json({
        success: false,
        message: 'Weekly tournament not found',
      });
    }

    tournament.title = title || tournament.title;
    tournament.date = date || tournament.date;
    tournament.link = link || tournament.link;
    tournament.description = description !== undefined ? description : tournament.description;
    tournament.isActive = isActive !== undefined ? isActive : tournament.isActive;

    const updatedTournament = await tournament.save();

    res.status(200).json({
      success: true,
      message: 'Weekly tournament updated successfully',
      data: updatedTournament,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update weekly tournament',
      error: error.message,
    });
  }
};

// @desc    Delete weekly tournament
// @route   DELETE /api/weekly-tournaments/:id
// @access  Private/Admin
export const deleteWeeklyTournament = async (req, res) => {
  try {
    const tournament = await WeeklyTournament.findById(req.params.id);

    if (!tournament) {
      return res.status(404).json({
        success: false,
        message: 'Weekly tournament not found',
      });
    }

    await tournament.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Weekly tournament deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete weekly tournament',
      error: error.message,
    });
  }
};

// @desc    Toggle tournament active status
// @route   PATCH /api/weekly-tournaments/:id/toggle
// @access  Private/Admin
export const toggleTournamentStatus = async (req, res) => {
  try {
    const tournament = await WeeklyTournament.findById(req.params.id);

    if (!tournament) {
      return res.status(404).json({
        success: false,
        message: 'Weekly tournament not found',
      });
    }

    tournament.isActive = !tournament.isActive;
    await tournament.save();

    res.status(200).json({
      success: true,
      message: `Tournament ${tournament.isActive ? 'activated' : 'deactivated'} successfully`,
      data: tournament,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to toggle tournament status',
      error: error.message,
    });
  }
};
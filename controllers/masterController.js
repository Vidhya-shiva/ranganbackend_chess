import Master from "../models/masterModel.js";

// @desc    Get all coaches
// @route   GET /api/masters
// @access  Public
export const getAllCoaches = async (req, res) => {
  try {
    const coaches = await Master.find({ active: true }).sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: coaches.length,
      data: coaches,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch coaches",
      error: error.message,
    });
  }
};

// @desc    Get single coach by ID
// @route   GET /api/masters/:id
// @access  Public
export const getCoachById = async (req, res) => {
  try {
    const coach = await Master.findById(req.params.id);
    
    if (!coach) {
      return res.status(404).json({
        success: false,
        message: "Coach not found",
      });
    }
    
    res.status(200).json({
      success: true,
      data: coach,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch coach",
      error: error.message,
    });
  }
};

// @desc    Create new coach
// @route   POST /api/masters
// @access  Private/Admin
export const createCoach = async (req, res) => {
  try {
    const { name, experience, description, image } = req.body;
    
    const coach = await Master.create({
      name,
      experience,
      description,
      image,
    });
    
    res.status(201).json({
      success: true,
      message: "Coach created successfully",
      data: coach,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create coach",
      error: error.message,
    });
  }
};

// @desc    Update coach
// @route   PUT /api/masters/:id
// @access  Private/Admin
export const updateCoach = async (req, res) => {
  try {
    const { name, experience, description, image, active } = req.body;
    
    const coach = await Master.findById(req.params.id);
    
    if (!coach) {
      return res.status(404).json({
        success: false,
        message: "Coach not found",
      });
    }
    
    coach.name = name || coach.name;
    coach.experience = experience || coach.experience;
    coach.description = description || coach.description;
    coach.image = image || coach.image;
    coach.active = active !== undefined ? active : coach.active;
    
    const updatedCoach = await coach.save();
    
    res.status(200).json({
      success: true,
      message: "Coach updated successfully",
      data: updatedCoach,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update coach",
      error: error.message,
    });
  }
};

// @desc    Delete coach
// @route   DELETE /api/masters/:id
// @access  Private/Admin
export const deleteCoach = async (req, res) => {
  try {
    const coach = await Master.findById(req.params.id);
    
    if (!coach) {
      return res.status(404).json({
        success: false,
        message: "Coach not found",
      });
    }
    
    // Soft delete by setting active to false
    coach.active = false;
    await coach.save();
    
    res.status(200).json({
      success: true,
      message: "Coach deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete coach",
      error: error.message,
    });
  }
};
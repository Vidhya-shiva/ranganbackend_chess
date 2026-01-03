import Enrollment from "../models/enrollmentModel.js";

// ✅ IMPROVED: Helper function to check if enrollment is duplicate
const isDuplicateEnrollment = async (enrollmentData) => {
  const {
    studentName,
    age,
    contactMobile,
    parentName,
    parentEmail,
    parentPhone,
    skillLevel,
    classType,
    classFormat,
    bookingDate,
    daysPerWeek,
    selectedDays,
    timing
  } = enrollmentData;

  // Build query object - only include fields that have values
  const query = {
    studentName: { $regex: new RegExp(`^${studentName.trim()}$`, 'i') },
    age: Number(age),
    contactMobile: contactMobile.trim(),
    skillLevel: skillLevel,
    classType: classType,
    classFormat: classFormat,
    daysPerWeek: Number(daysPerWeek),
    selectedDays: { $all: selectedDays, $size: selectedDays.length }
  };

  // Add parent fields only if they exist
  if (parentName && parentName.trim()) {
    query.parentName = { $regex: new RegExp(`^${parentName.trim()}$`, 'i') };
  }
  if (parentEmail && parentEmail.trim()) {
    query.parentEmail = { $regex: new RegExp(`^${parentEmail.trim()}$`, 'i') };
  }
  if (parentPhone && parentPhone.trim()) {
    query.parentPhone = parentPhone.trim();
  }

  // Add timing if exists
  if (timing && timing.trim()) {
    query.timing = timing.trim();
  }

  // Check if booking date matches (same date)
  if (bookingDate) {
    const searchDate = new Date(bookingDate);
    searchDate.setHours(0, 0, 0, 0);
    const nextDay = new Date(searchDate);
    nextDay.setDate(nextDay.getDate() + 1);
    
    query.bookingDate = {
      $gte: searchDate,
      $lt: nextDay
    };
  }

  const existingEnrollment = await Enrollment.findOne(query);
  return existingEnrollment !== null;
};

// @desc    Create new enrollment (Public) - WITH DUPLICATE CHECK
// @route   POST /api/enrollments
// @access  Public
export const createEnrollment = async (req, res) => {
  try {
    const {
      studentName,
      age,
      contactMobile,
      parentName,
      parentEmail,
      parentPhone,
      skillLevel,
      classType,
      classFormat,
      bookingDate,
      daysPerWeek,
      selectedDays,
      timing,
    } = req.body;

    // ✅ CHECK FOR DUPLICATE ENROLLMENT
    const isDuplicate = await isDuplicateEnrollment(req.body);

    if (isDuplicate) {
      return res.status(409).json({
        success: false,
        message: "Already enrolled! An enrollment with the exact same details already exists.",
      });
    }

    const enrollment = await Enrollment.create({
      studentName,
      age,
      contactMobile,
      parentName,
      parentEmail,
      parentPhone,
      skillLevel,
      classType,
      classFormat,
      bookingDate,
      daysPerWeek,
      selectedDays,
      timing,
    });

    res.status(201).json({
      success: true,
      message: "Enrollment created successfully",
      data: enrollment,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all enrollments (Admin only)
// @route   GET /api/enrollments
// @access  Private/Admin
export const getAllEnrollments = async (req, res) => {
  try {
    const { status } = req.query;
    
    let filter = {};
    if (status && status !== "all") {
      filter.status = status;
    }

    const enrollments = await Enrollment.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: enrollments.length,
      data: enrollments,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get single enrollment by ID (Admin only)
// @route   GET /api/enrollments/:id
// @access  Private/Admin
export const getEnrollmentById = async (req, res) => {
  try {
    const enrollment = await Enrollment.findById(req.params.id);

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: "Enrollment not found",
      });
    }

    res.status(200).json({
      success: true,
      data: enrollment,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update enrollment (Admin only)
// @route   PUT /api/enrollments/:id
// @access  Private/Admin
export const updateEnrollment = async (req, res) => {
  try {
    const enrollment = await Enrollment.findById(req.params.id);

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: "Enrollment not found",
      });
    }

    const updatedEnrollment = await Enrollment.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: "Enrollment updated successfully",
      data: updatedEnrollment,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete enrollment (Admin only)
// @route   DELETE /api/enrollments/:id
// @access  Private/Admin
export const deleteEnrollment = async (req, res) => {
  try {
    const enrollment = await Enrollment.findById(req.params.id);

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: "Enrollment not found",
      });
    }

    await Enrollment.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Enrollment deleted successfully",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
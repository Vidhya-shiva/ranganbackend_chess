import GalleryItem from "../models/GalleryItem.js";

// @desc    Get all achievements
// @route   GET /api/gallery
// @access  Public
export const getAllItems = async (req, res) => {
  try {
    const items = await GalleryItem.find({ category: "achievements" }).sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: items.length,
      data: items,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch achievements",
      error: error.message,
    });
  }
};

// @desc    Get single achievement by ID
// @route   GET /api/gallery/:id
// @access  Public
export const getItemById = async (req, res) => {
  try {
    const item = await GalleryItem.findById(req.params.id);
    
    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Achievement not found",
      });
    }
    
    res.status(200).json({
      success: true,
      data: item,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch achievement",
      error: error.message,
    });
  }
};

// @desc    Create new achievement
// @route   POST /api/gallery
// @access  Private/Admin
export const createItem = async (req, res) => {
  try {
    const { title, description, image } = req.body;
    
    if (!title || !description || !image) {
      return res.status(400).json({
        success: false,
        message: "Title, description, and image are required",
      });
    }
    
    const itemData = {
      title,
      category: "achievements",
      description,
      image,
    };
    
    const item = await GalleryItem.create(itemData);
    
    res.status(201).json({
      success: true,
      message: "Achievement created successfully",
      data: item,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create achievement",
      error: error.message,
    });
  }
};

// @desc    Update achievement
// @route   PUT /api/gallery/:id
// @access  Private/Admin
export const updateItem = async (req, res) => {
  try {
    const { title, description, image } = req.body;
    
    const item = await GalleryItem.findById(req.params.id);
    
    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Achievement not found",
      });
    }
    
    // Update fields
    item.title = title || item.title;
    item.description = description || item.description;
    item.image = image || item.image;
    item.category = "achievements";
    
    const updatedItem = await item.save();
    
    res.status(200).json({
      success: true,
      message: "Achievement updated successfully",
      data: updatedItem,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update achievement",
      error: error.message,
    });
  }
};

// @desc    Delete achievement
// @route   DELETE /api/gallery/:id
// @access  Private/Admin
export const deleteItem = async (req, res) => {
  try {
    const item = await GalleryItem.findById(req.params.id);
    
    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Achievement not found",
      });
    }
    
    await item.deleteOne();
    
    res.status(200).json({
      success: true,
      message: "Achievement deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete achievement",
      error: error.message,
    });
  }
};
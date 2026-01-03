import Banner from "../models/bannerModel.js";

// @desc    Get all banners
// @route   GET /api/banners
// @access  Public
export const getAllBanners = async (req, res) => {
  try {
    const banners = await Banner.find({ active: true }).sort({ order: 1 });
    
    res.status(200).json({
      success: true,
      count: banners.length,
      data: banners,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch banners",
      error: error.message,
    });
  }
};

// @desc    Get single banner by ID
// @route   GET /api/banners/:id
// @access  Public
export const getBannerById = async (req, res) => {
  try {
    const banner = await Banner.findById(req.params.id);
    
    if (!banner) {
      return res.status(404).json({
        success: false,
        message: "Banner not found",
      });
    }
    
    res.status(200).json({
      success: true,
      data: banner,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch banner",
      error: error.message,
    });
  }
};

// @desc    Create new banner
// @route   POST /api/banners
// @access  Private/Admin
export const createBanner = async (req, res) => {
  try {
    const { title, subtitle, image, active, order } = req.body;
    
    // Get the highest order value if not provided
    let bannerOrder = order;
    if (bannerOrder === undefined || bannerOrder === null) {
      const highestOrder = await Banner.findOne().sort({ order: -1 });
      bannerOrder = highestOrder ? highestOrder.order + 1 : 1;
    }
    
    const banner = await Banner.create({
      title,
      subtitle,
      image,
      active: active !== undefined ? active : true,
      order: bannerOrder,
    });
    
    res.status(201).json({
      success: true,
      message: "Banner created successfully",
      data: banner,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create banner",
      error: error.message,
    });
  }
};

// @desc    Update banner
// @route   PUT /api/banners/:id
// @access  Private/Admin
export const updateBanner = async (req, res) => {
  try {
    const { title, subtitle, image, active, order } = req.body;
    
    const banner = await Banner.findById(req.params.id);
    
    if (!banner) {
      return res.status(404).json({
        success: false,
        message: "Banner not found",
      });
    }
    
    banner.title = title || banner.title;
    banner.subtitle = subtitle || banner.subtitle;
    banner.image = image || banner.image;
    banner.active = active !== undefined ? active : banner.active;
    banner.order = order !== undefined ? order : banner.order;
    
    const updatedBanner = await banner.save();
    
    res.status(200).json({
      success: true,
      message: "Banner updated successfully",
      data: updatedBanner,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update banner",
      error: error.message,
    });
  }
};

// @desc    Delete banner
// @route   DELETE /api/banners/:id
// @access  Private/Admin
export const deleteBanner = async (req, res) => {
  try {
    const banner = await Banner.findById(req.params.id);
    
    if (!banner) {
      return res.status(404).json({
        success: false,
        message: "Banner not found",
      });
    }
    
    // Soft delete by setting active to false
    banner.active = false;
    await banner.save();
    
    res.status(200).json({
      success: true,
      message: "Banner deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete banner",
      error: error.message,
    });
  }
};

// @desc    Reorder banners
// @route   PUT /api/banners/reorder
// @access  Private/Admin
export const reorderBanners = async (req, res) => {
  try {
    const { bannerOrders } = req.body; // Array of {id, order} objects
    
    if (!Array.isArray(bannerOrders)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request data",
      });
    }
    
    const updatePromises = bannerOrders.map(({ id, order }) =>
      Banner.findByIdAndUpdate(id, { order })
    );
    
    await Promise.all(updatePromises);
    
    res.status(200).json({
      success: true,
      message: "Banners reordered successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to reorder banners",
      error: error.message,
    });
  }
};
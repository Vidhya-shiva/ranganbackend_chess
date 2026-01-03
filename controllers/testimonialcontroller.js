import Testimonial from "../models/testimonialmodel.js";
import mongoose from "mongoose";

export const createTestimonial = async (req, res) => {
  try {
    const {
      name,
      quote,
      designation,
      year,
      rating,
      achievement,
      type,
      profilePreviewUrl,
    } = req.body;

    console.log("CREATE TESTIMONIAL - Received:", { name, designation, year, type });

    if (!name?.trim() || !quote?.trim() || !designation?.trim() || !year) {
      return res.status(400).json({ 
        message: "Missing required fields", 
        success: false 
      });
    }

    let profilePicture = profilePreviewUrl?.trim() || "";

    if (req.file) {
      profilePicture = `/uploads/${req.file.filename}`;
    }

    if (!profilePicture) {
      profilePicture = "https://picsum.photos/seed/default/200/200.jpg";
    }

    const parsedRating = Number(rating);
    const finalRating = !isNaN(parsedRating) ? parsedRating : 5;

    const testimonialdata = new Testimonial({
      name: name.trim(),
      quote: quote.trim(),
      designation: designation.trim(),
      year: year.trim(),
      rating: finalRating,
      profilePicture,
      achievement: achievement?.trim() || "",
      type: type || "Student",
      isApproved: false,
      updatedAt: Date.now(),
    });

    await testimonialdata.save();
    
    console.log("✓ Testimonial created:", testimonialdata._id);

    return res.status(201).json({ success: true, data: testimonialdata });
  } catch (error) {
    console.error("✗ createTestimonial error:", error.message);
    return res.status(500).json({ 
      message: error.message || "Failed to create testimonial", 
      success: false 
    });
  }
};

export const getTestimonials = async (req, res) => {
  try {
    const approvedOnly = req.query.approvedOnly === "true";
    const filter = approvedOnly ? { isApproved: true } : {};
    
    const testimonials = await Testimonial.find(filter).sort({ createdAt: -1 });
    
    console.log(`✓ Found ${testimonials.length} testimonials`);
    
    return res.json({ success: true, data: testimonials });
  } catch (error) {
    console.error("✗ getTestimonials error:", error.message);
    return res.status(500).json({ message: error.message, success: false });
  }
};

export const getTestimonialById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid ID", success: false });
    }

    const testimonial = await Testimonial.findById(req.params.id);
    if (!testimonial) {
      return res.status(404).json({ message: "Not found", success: false });
    }
    return res.json({ success: true, data: testimonial });
  } catch (error) {
    console.error("✗ getTestimonialById error:", error.message);
    return res.status(500).json({ message: error.message, success: false });
  }
};

export const updateTestimonial = async (req, res) => {
  try {
    console.log("UPDATE TESTIMONIAL - ID:", req.params.id);

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid ID", success: false });
    }

    const testimonial = await Testimonial.findById(req.params.id);
    if (!testimonial) {
      return res.status(404).json({ message: "Not found", success: false });
    }

    const {
      name,
      quote,
      designation,
      year,
      rating,
      achievement,
      type,
      profilePreviewUrl,
    } = req.body;

    // Update only provided fields
    if (name?.trim()) testimonial.name = name.trim();
    if (quote?.trim()) testimonial.quote = quote.trim();
    if (designation?.trim()) testimonial.designation = designation.trim();
    if (year?.trim()) testimonial.year = year.trim();
    if (rating) testimonial.rating = Number(rating);
    if (achievement !== undefined) testimonial.achievement = achievement?.trim() || "";
    if (type) testimonial.type = type;

    // Handle image update
    if (req.file) {
      testimonial.profilePicture = `/uploads/${req.file.filename}`;
    } else if (profilePreviewUrl?.trim()) {
      testimonial.profilePicture = profilePreviewUrl.trim();
    }

    testimonial.updatedAt = Date.now();
    
    await testimonial.save();
    
    console.log("✓ Testimonial updated successfully");
    return res.json({ success: true, data: testimonial });
  } catch (error) {
    console.error("✗ updateTestimonial error:", error.message);
    return res.status(500).json({ 
      message: error.message || "Failed to update", 
      success: false 
    });
  }
};

export const deleteTestimonial = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid ID", success: false });
    }

    const deleted = await Testimonial.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: "Not found", success: false });
    }

    console.log(`✓ Testimonial ${req.params.id} deleted`);
    return res.json({ 
      success: true, 
      message: "Deleted successfully", 
      data: deleted 
    });
  } catch (error) {
    console.error("✗ deleteTestimonial error:", error.message);
    return res.status(500).json({ 
      message: "Failed to delete", 
      success: false 
    });
  }
};

export const approveTestimonial = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid ID", success: false });
    }

    const testimonial = await Testimonial.findById(req.params.id);
    if (!testimonial) {
      return res.status(404).json({ message: "Not found", success: false });
    }
    
    testimonial.isApproved = !testimonial.isApproved;
    testimonial.updatedAt = Date.now();
    await testimonial.save();
    
    console.log(`✓ Testimonial ${testimonial.isApproved ? 'approved' : 'unapproved'}`);
    return res.json({ success: true, data: testimonial });
  } catch (error) {
    console.error("✗ approveTestimonial error:", error.message);
    return res.status(500).json({ 
      message: "Failed to update approval", 
      success: false 
    });
  }
};
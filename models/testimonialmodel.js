import mongoose from "mongoose";

const testimonialSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: [true, "Name is required"], 
    trim: true 
  },
  quote: { 
    type: String, 
    required: [true, "Quote is required"], 
    trim: true 
  },
  designation: { 
    type: String, 
    required: [true, "Designation is required"], 
    trim: true 
  },
  achievement: { 
    type: String, 
    trim: true, 
    default: "" 
  },
  year: { 
    type: String, 
    required: [true, "Year is required"], 
    trim: true 
  },
  rating: { 
    type: Number, 
    required: [true, "Rating is required"], 
    min: 1, 
    max: 5, 
    default: 5 
  },
  type: { 
    type: String, 
    enum: ["Student", "Working Professional"], 
    default: "Student" 
  },
  profilePicture: { 
    type: String, 
    default: "https://picsum.photos/seed/default/200/200.jpg" 
  },
  isApproved: { 
    type: Boolean, 
    default: false 
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  },
  updatedAt: { 
    type: Date, 
    default: Date.now 
  },
});

// NO PRE-SAVE HOOK - We'll update manually in the controller

const Testimonial = mongoose.model("Testimonial", testimonialSchema);
export default Testimonial;
import mongoose from "mongoose";

const galleryItemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: ["achievements"],
      default: "achievements",
    },
    description: {
      type: String,
      required: [true, "Description is required"],
    },
    image: {
      type: String,
      required: [true, "Image is required"],
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
galleryItemSchema.index({ category: 1 });

const GalleryItem = mongoose.model("GalleryItem", galleryItemSchema);

export default GalleryItem;
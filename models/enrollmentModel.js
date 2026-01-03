import mongoose from "mongoose";

const enrollmentSchema = new mongoose.Schema(
  {
    studentName: {
      type: String,
      required: true,
      trim: true,
    },
    age: {
      type: Number,
      required: true,
    },
    contactMobile: {
      type: String,
      required: true,
      trim: true,
    },
    parentName: {
      type: String,
      trim: true,
    },
    parentEmail: {
      type: String,
      trim: true,
      lowercase: true,
    },
    parentPhone: {
      type: String,
      trim: true,
    },
    skillLevel: {
      type: String,
      required: true,
      enum: ["Beginner", "Intermediate", "Advanced"],
    },
    classType: {
      type: String,
      required: true,
      enum: ["Online", "Offline"],
    },
    classFormat: {
      type: String,
      required: true,
      enum: ["Group", "Private"],
    },
    bookingDate: {
      type: Date,
      required: true,
    },
    daysPerWeek: {
      type: Number,
      required: true,
      min: 1,
      max: 7,
    },
    selectedDays: {
      type: [String],
      required: true,
    },
    timing: {
      type: String,
    },
    status: {
      type: String,
      enum: ["Pending", "Contacted", "Enrolled", "Rejected"],
      default: "Pending",
    },
    notes: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const Enrollment = mongoose.model("Enrollment", enrollmentSchema);

export default Enrollment;
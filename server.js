import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import connectDB from "./config/db.js";
import adminRoutes from "./routes/adminRoutes.js";
import galleryRoutes from "./routes/galleryRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import blogRoutes from "./routes/blogRoutes.js";
import tournamentRoutes from "./routes/tournamentRoutes.js";
import masterRoutes from "./routes/masterRoute.js";
import bannerRoutes from "./routes/bannerRoute.js";
import puzzleRoutes from "./routes/puzzleRoutes.js";
import enrollmentRoutes from "./routes/enrollmentRoutes.js";
import weeklyTournamentRoutes from "./routes/weeklyTournamentRoutes.js";
import seedAdmin from "./utils/seedAdmin.js";
import testimonialRoutes from "./routes/testimonialroute.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load env variables
dotenv.config();

// 🔥 Check if environment variables are loaded
console.log('📌 Checking environment variables:');
console.log('MONGODB_URI exists:', !!process.env.MONGODB_URI);
console.log('PORT:', process.env.PORT || 3018);

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use("/api/admin", adminRoutes);
app.use("/api/gallery", galleryRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/testimonials", testimonialRoutes);
app.use("/api/tournaments", tournamentRoutes);
app.use("/api/masters", masterRoutes);
app.use("/api/banners", bannerRoutes);
app.use("/api/puzzles", puzzleRoutes);
app.use("/api/enrollments", enrollmentRoutes);
app.use("/api/weekly-tournaments", weeklyTournamentRoutes);

// Health check route
app.get("/", (req, res) => {
  res.json({ message: "Chess Academy API is running..." });
});

// Error handling middleware
app.use((err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode);
  res.json({
    message: err.message,
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
});

const PORT = process.env.PORT || 5000;

// 🔥 FIXED: Connect to database first, THEN start server
const startServer = async () => {
  try {
    // Connect to database
    await connectDB();
    
    // Seed admin after successful DB connection
    await seedAdmin();
    
    // Start server only after DB is connected
    app.listen(PORT, () => {
      console.log(`✅ Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

// Start the server
startServer();
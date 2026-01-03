import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    // Handle different file types
    let prefix = 'file-';
    if (file.mimetype.startsWith('video/')) {
      prefix = 'video-';
    } else if (file.mimetype.startsWith('image/')) {
      prefix = 'image-';
    } else if (file.mimetype === 'application/pdf') {
      prefix = 'document-';
    }
    cb(null, prefix + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  // Accept images, videos, and PDFs (for tournament documents)
  if (file.mimetype.startsWith('image/') || 
      file.mimetype.startsWith('video/') ||
      file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only image, video, and PDF files are allowed!'), false);
  }
};

export const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB max file size (for videos)
  }
});

// @desc    Upload single image/video/document
// @route   POST /api/upload
// @access  Private/Admin
export const uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    // Return full URL with protocol and host
    const protocol = req.protocol; // http or https
    const host = req.get('host'); // localhost:5000 or your domain
    const fileUrl = `${protocol}://${host}/uploads/${req.file.filename}`;

    res.status(200).json({
      success: true,
      message: 'File uploaded successfully',
      url: fileUrl,
      data: {
        url: fileUrl,
        filename: req.file.filename,
        size: req.file.size,
        type: req.file.mimetype
      }
    });
  } catch (error) {
    console.error('uploadImage error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload file',
      error: error.message
    });
  }
};

// @desc    Upload multiple files (for blog - image + video)
// @route   POST /api/upload/multiple
// @access  Private/Admin
export const uploadMultiple = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No files uploaded'
      });
    }

    // Return full URLs for all files
    const protocol = req.protocol;
    const host = req.get('host');
    
    const uploadedFiles = req.files.map(file => ({
      url: `${protocol}://${host}/uploads/${file.filename}`,
      filename: file.filename,
      size: file.size,
      type: file.mimetype
    }));

    res.status(200).json({
      success: true,
      message: 'Files uploaded successfully',
      data: uploadedFiles
    });
  } catch (error) {
    console.error('uploadMultiple error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload files',
      error: error.message
    });
  }
};

// @desc    Upload tournament registration documents (Photo ID, Aadhar, Screenshots, QR Code)
// @route   POST /api/upload/tournament-documents
// @access  Public (for user registration)
export const uploadTournamentDocuments = async (req, res) => {
  try {
    console.log('📤 Upload Request received');
    console.log('req.files:', req.files);
    console.log('req.file:', req.file);

    // ✅ CRITICAL FIX: Check if req.files exists and is an object (from upload.fields())
    if (!req.files || Object.keys(req.files).length === 0) {
      console.error('❌ No files uploaded');
      return res.status(400).json({
        success: false,
        message: 'No files uploaded'
      });
    }

    // Return full URLs for all files with field names
    const protocol = req.protocol;
    const host = req.get('host');
    
    const uploadedFiles = {};
    
    // ✅ FIXED: Iterate over req.files object (not array)
    // When using upload.fields(), req.files is an object like:
    // { photoId: [file1], paymentQRCode: [file2] }
    Object.keys(req.files).forEach(fieldName => {
      const filesArray = req.files[fieldName];
      if (filesArray && filesArray.length > 0) {
        const file = filesArray[0]; // Take first file from array
        uploadedFiles[fieldName] = {
          url: `${protocol}://${host}/uploads/${file.filename}`,
          filename: file.filename,
          name: file.originalname,
          size: file.size,
          type: file.mimetype
        };
      }
    });

    console.log('✅ Files processed:', uploadedFiles);

    res.status(200).json({
      success: true,
      message: 'Documents uploaded successfully',
      data: uploadedFiles
    });
  } catch (error) {
    console.error('❌ uploadTournamentDocuments error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({
      success: false,
      message: 'Failed to upload documents',
      error: error.message
    });
  }
};
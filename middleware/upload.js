const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '../public/uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function(req, file, cb) {
    // Create unique filename: timestamp-randomstring-originalname
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext).replace(/\s+/g, '-');
    cb(null, name + '-' + uniqueSuffix + ext);
  }
});

// File filter - only allow common photo image types and PDF (no video, no GIF)
const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const mime = (file.mimetype || '').toLowerCase();

  const imageTypes = /jpeg|jpg|png|webp/;
  const isImage = imageTypes.test(ext) && mime.startsWith('image/');
  const isPdf = ext === '.pdf' && mime === 'application/pdf';

  if (isImage || isPdf) {
    return cb(null, true);
  } else {
    cb(new Error('Only photo image files (JPEG, JPG, PNG, WEBP) or PDF documents are allowed. GIF, video and other types are not permitted.'));
  }
};

// Configure multer
const MAX_FILE_SIZE =
  (process.env.MAX_FILE_SIZE && parseInt(process.env.MAX_FILE_SIZE, 10)) ||
  20 * 1024 * 1024; // default 20MB

const upload = multer({
  storage: storage,
  limits: {
    fileSize: MAX_FILE_SIZE
  },
  fileFilter: fileFilter
});

// Middleware for single file upload
exports.uploadSingle = (fieldName) => {
  return (req, res, next) => {
    const uploadHandler = upload.single(fieldName);
    
    uploadHandler(req, res, function(err) {
      if (err instanceof multer.MulterError) {
        // Multer error
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            success: false,
            message: `File too large. Maximum size is ${Math.round(
              MAX_FILE_SIZE / (1024 * 1024)
            )}MB`
          });
        }
        return res.status(400).json({
          success: false,
          message: err.message
        });
      } else if (err) {
        // Other errors
        return res.status(400).json({
          success: false,
          message: err.message
        });
      }

      // Everything went fine
      next();
    });
  };
};

// Middleware for multiple files upload
exports.uploadMultiple = (fieldName, maxCount = 10) => {
  return (req, res, next) => {
    const uploadHandler = upload.array(fieldName, maxCount);
    
    uploadHandler(req, res, function(err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            success: false,
            message: `File too large. Maximum size is ${Math.round(
              MAX_FILE_SIZE / (1024 * 1024)
            )}MB`
          });
        }
        if (err.code === 'LIMIT_UNEXPECTED_FILE') {
          return res.status(400).json({
            success: false,
            message: `Too many files. Maximum is ${maxCount}`
          });
        }
        return res.status(400).json({
          success: false,
          message: err.message
        });
      } else if (err) {
        return res.status(400).json({
          success: false,
          message: err.message
        });
      }

      // Everything went fine
      next();
    });
  };
};

// Middleware for images + single PDF
exports.uploadImagesAndPdf = (maxImages = 3) => {
  return (req, res, next) => {
    const uploadHandler = upload.fields([
      { name: 'images', maxCount: maxImages },
      { name: 'pdf', maxCount: 1 }
    ]);

    uploadHandler(req, res, function(err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            success: false,
            message: 'File too large. Maximum size is 5MB'
          });
        }
        if (err.code === 'LIMIT_UNEXPECTED_FILE') {
          return res.status(400).json({
            success: false,
            message: `Too many files or unexpected field.`
          });
        }
        return res.status(400).json({
          success: false,
          message: err.message
        });
      } else if (err) {
        return res.status(400).json({
          success: false,
          message: err.message
        });
      }

      // Everything went fine
      next();
    });
  };
};

// Helper function to delete file
exports.deleteFile = (filename) => {
  try {
    const filePath = path.join(uploadDir, filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error deleting file:', error);
    return false;
  }
};


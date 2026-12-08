import multer from 'multer';

const memoryUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

/**
 * Parses optional multipart/form-data single file field ("file") into req.file,
 * enforcing the 10MB upload limit while allowing JSON/base64 payloads to pass through.
 */
export function handleUploadMiddleware(req, res, next) {
  if (req.is('multipart/form-data')) {
    memoryUpload.single('file')(req, res, (err) => {
      if (err) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ error: 'File size exceeds the maximum allowed limit (10MB).' });
        }
        return res.status(400).json({ error: err.message });
      }
      return next();
    });
  } else {
    return next();
  }
}

export default handleUploadMiddleware;

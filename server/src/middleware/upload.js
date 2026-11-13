import multer from 'multer';
import { HttpError } from '../util/http.js';

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter(req, file, callback) {
    const nameOk = String(file.originalname || '').toLowerCase().endsWith('.pdf');
    const typeOk = file.mimetype === 'application/pdf' || file.mimetype === 'application/octet-stream';
    if (!nameOk || !typeOk) {
      callback(new HttpError(400, 'Upload a PDF file.'));
      return;
    }
    callback(null, true);
  },
});

export function uploadPdf(req, res, next) {
  upload.single('resume')(req, res, (error) => {
    if (!error) return next();
    if (error.code === 'LIMIT_FILE_SIZE') {
      return next(new HttpError(400, 'PDF files must be 5 MB or smaller.'));
    }
    if (error instanceof HttpError) return next(error);
    return next(new HttpError(400, error.message || 'The upload could not be completed.'));
  });
}

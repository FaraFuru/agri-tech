import fs from 'fs';
import os from 'os';
import path from 'path';
import multer from 'multer';

// Serverless-safe uploads directory: use os.tmpdir() on Vercel's read-only /var/task
export const getUploadsDir = () => {
  const targetDir = process.env.VERCEL
    ? path.join(os.tmpdir(), 'agritech-uploads')
    : path.resolve(process.cwd(), 'uploads');
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }
  return targetDir;
};

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    try {
      cb(null, getUploadsDir());
    } catch (err) {
      cb(err);
    }
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '.jpg').toLowerCase();
    const safeBase = path
      .basename(file.originalname || 'upload', ext)
      .replace(/[^a-z0-9-_]/gi, '-')
      .slice(0, 40);
    cb(null, `${Date.now()}-${safeBase}${ext}`);
  },
});

const fileFilter = (_req, file, cb) => {
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only JPEG, PNG, WEBP, and SVG image files are supported'), false);
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

export default upload;


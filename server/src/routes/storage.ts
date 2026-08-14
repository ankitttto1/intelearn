import { Router, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { Profile } from '../models/index.js';
import { AuthRequest, authMiddleware } from '../middleware/auth.js';

const router = Router();
const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});

const upload = multer({ storage });

router.post('/upload/:bucket', authMiddleware, upload.single('file'), async (req: AuthRequest, res: Response) => {
  try {
    const bucket = String(req.params.bucket);
    const filePath = (req.body.path as string) || req.file?.originalname || 'file';
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: { message: 'No file uploaded' } });
    }

    const destDir = path.join(UPLOAD_DIR, bucket, path.dirname(filePath));
    fs.mkdirSync(destDir, { recursive: true });
    const destPath = path.join(UPLOAD_DIR, bucket, filePath);
    fs.renameSync(file.path, destPath);

    res.json({ data: { path: filePath }, error: null });
  } catch (err: any) {
    res.status(500).json({ error: { message: err.message } });
  }
});

router.post('/upload-buffer/:bucket', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const bucket = String(req.params.bucket);
    const { path: filePath, content, contentType, upsert } = req.body;
    const pathStr = (filePath as string) || 'file';

    const destDir = path.join(UPLOAD_DIR, bucket, path.dirname(pathStr));
    fs.mkdirSync(destDir, { recursive: true });
    const destPath = path.join(UPLOAD_DIR, bucket, pathStr);

    if (upsert && fs.existsSync(destPath)) {
      fs.unlinkSync(destPath);
    }

    const buffer = Buffer.from(content, 'base64');
    fs.writeFileSync(destPath, buffer);

    res.json({ data: { path: pathStr }, error: null });
  } catch (err: any) {
    res.status(500).json({ error: { message: err.message } });
  }
});

router.get('/public/:bucket/*', (req, res) => {
  const bucket = String(req.params.bucket);
  const filePath = String((req.params as any)[0] || '');
  const fullPath = path.join(UPLOAD_DIR, bucket, filePath);

  if (!fs.existsSync(fullPath)) {
    return res.status(404).json({ error: { message: 'File not found' } });
  }

  res.sendFile(path.resolve(fullPath));
});

router.get('/signed/:bucket/*', authMiddleware, (req, res) => {
  const bucket = String(req.params.bucket);
  const filePath = String((req.params as any)[0] || '');
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  const signedUrl = `${baseUrl}/api/storage/public/${bucket}/${filePath}`;

  res.json({ data: { signedUrl }, error: null });
});

export default router;

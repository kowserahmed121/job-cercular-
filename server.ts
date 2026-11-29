import express from 'express';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';
import { dbStore } from './server/store.ts';
import type { ApplicationStatus, UploadedFileMeta } from './src/types.ts';

const PORT = Number(process.env.PORT) || 3000;
const UPLOADS_DIR = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const safeExt = path.extname(file.originalname).toLowerCase().replace(/[^a-z0-9.]/g, '');
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}${safeExt}`;
    cb(null, unique);
  },
});

const uploadPhoto = multer({
  storage,
  limits: { fileSize: 550 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (['image/jpeg', 'image/png', 'image/jpg'].includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Photo must be JPG or PNG format.'));
    }
  },
});

const uploadCv = multer({
  storage,
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'].includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('CV must be PDF, JPG, or PNG format.'));
    }
  },
});

async function startServer() {
  const app = express();
  const corsOrigin = process.env.CORS_ORIGIN;
  if (corsOrigin) {
    app.use((req, res, next) => {
      res.header('Access-Control-Allow-Origin', corsOrigin);
      res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
      res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      if (req.method === 'OPTIONS') {
        return res.sendStatus(204);
      }
      next();
    });
  }
  app.use(express.json({ limit: '5mb' }));
  app.use('/uploads', express.static(UPLOADS_DIR));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/bootstrap', (_req, res) => {
    res.json(dbStore.getBootstrap());
  });

  // Circulars
  app.post('/api/circulars', (req, res) => {
    const created = dbStore.createCircular(req.body || {});
    res.status(201).json(created);
  });

  app.put('/api/circulars/:id', (req, res) => {
    const updated = dbStore.updateCircular(req.params.id, req.body || {});
    if (!updated) return res.status(404).json({ error: 'Circular not found' });
    res.json(updated);
  });

  app.post('/api/circulars/:id/duplicate', (req, res) => {
    const cloned = dbStore.duplicateCircular(req.params.id);
    if (!cloned) return res.status(404).json({ error: 'Circular not found' });
    res.status(201).json(cloned);
  });

  app.delete('/api/circulars/:id', (req, res) => {
    const ok = dbStore.deleteCircular(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Circular not found' });
    res.json({ ok: true });
  });

  // Job Posts inside a Circular
  app.post('/api/circulars/:id/posts', (req, res) => {
    const created = dbStore.addPost(req.params.id, req.body);
    if (!created) return res.status(404).json({ error: 'Circular not found' });
    res.status(201).json(created);
  });

  app.put('/api/circulars/:id/posts/:postId', (req, res) => {
    const updated = dbStore.updatePost(req.params.id, req.params.postId, req.body);
    if (!updated) return res.status(404).json({ error: 'Circular or post not found' });
    res.json(updated);
  });

  app.delete('/api/circulars/:id/posts/:postId', (req, res) => {
    const ok = dbStore.deletePost(req.params.id, req.params.postId);
    if (!ok) return res.status(404).json({ error: 'Circular or post not found' });
    res.json({ ok: true });
  });

  // Master Data (Branches, University/Board options, UGC Universities & Departments)
  app.put('/api/master-data', (req, res) => {
    const updated = dbStore.updateMasterData(req.body || {});
    res.json(updated);
  });

  // File Uploads
  app.post('/api/upload/photo', (req, res) => {
    uploadPhoto.single('file')(req, res, (err) => {
      if (err) {
        return res.status(400).json({ error: err.message || 'Failed to upload photo' });
      }
      if (!req.file) {
        return res.status(400).json({ error: 'No photo file provided' });
      }
      const meta: UploadedFileMeta = {
        filename: req.file.filename,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        size: req.file.size,
        url: `/uploads/${req.file.filename}`,
      };
      res.json(meta);
    });
  });

  app.post('/api/upload/cv', (req, res) => {
    uploadCv.single('file')(req, res, (err) => {
      if (err) {
        return res.status(400).json({ error: err.message || 'Failed to upload CV' });
      }
      if (!req.file) {
        return res.status(400).json({ error: 'No CV file provided' });
      }
      const meta: UploadedFileMeta = {
        filename: req.file.filename,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        size: req.file.size,
        url: `/uploads/${req.file.filename}`,
      };
      res.json(meta);
    });
  });

  // Applications: Filter & Sort
  app.get('/api/applications', (req, res) => {
    const q = req.query as Record<string, string | undefined>;
    const result = dbStore.queryApplications({
      search: q.search,
      circularId: q.circularId,
      branch: q.branch,
      postId: q.postId,
      status: q.status,
      universityBoard: q.universityBoard,
      institutionName: q.institutionName,
      department: q.department,
      experience: q.experience,
      gender: q.gender,
      homeDistrict: q.homeDistrict,
      noticePeriod: q.noticePeriod,
      skill: q.skill,
      sscBoard: q.sscBoard,
      minSscGpa: q.minSscGpa,
      minHscGpa: q.minHscGpa,
      minBachelorCgpa: q.minBachelorCgpa,
      minMasterCgpa: q.minMasterCgpa,
      minExpYears: q.minExpYears,
      minAge: q.minAge,
      maxAge: q.maxAge,
      maxExpectedSalary: q.maxExpectedSalary,
      minJobsCount: q.minJobsCount,
      hasAchievement: q.hasAchievement,
      achievementType: q.achievementType,
      responsibilityTag: q.responsibilityTag,
      sortBy: q.sortBy,
      sortOrder: q.sortOrder === 'asc' ? 'asc' : 'desc',
    });
    res.json(result);
  });

  app.post('/api/applications/bulk-status', (req, res) => {
    const { ids, status, adminNote } = req.body as {
      ids: string[];
      status: ApplicationStatus;
      adminNote?: string;
    };
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ error: 'No applications selected' });
    }
    const updatedCount = dbStore.bulkUpdateStatus(ids, status, adminNote);
    res.json({ ok: true, updatedCount });
  });

  // Applicant Dashboard Lookup
  app.get('/api/applications/lookup', (req, res) => {
    const query = String(req.query.q || '');
    const items = dbStore.lookupApplications(query);
    res.json({ applications: items });
  });

  app.get('/api/applications/:id', (req, res) => {
    const item = dbStore.getApplicationById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Application not found' });
    res.json(item);
  });

  app.post('/api/applications', (req, res) => {
    const body = req.body;
    if (!body?.agreedToRequirements) {
      return res
        .status(400)
        .json({ error: 'You must confirm that you meet all post requirements before submitting.' });
    }
    const created = dbStore.createApplication(body);
    res.status(201).json(created);
  });

  app.put('/api/applications/:id', (req, res) => {
    try {
      const actor = req.query.actor === 'admin' ? 'Admin' : 'Applicant';
      const updated = dbStore.updateApplication(req.params.id, req.body, actor);
      if (!updated) return res.status(404).json({ error: 'Application not found' });
      res.json(updated);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to update application';
      res.status(403).json({ error: message });
    }
  });

  app.patch('/api/applications/:id/status', (req, res) => {
    const { status, adminNote, allowApplicantEdit } = req.body as {
      status: ApplicationStatus;
      adminNote?: string;
      allowApplicantEdit?: boolean;
    };
    const updated = dbStore.updateApplicationStatus(
      req.params.id,
      status,
      adminNote,
      allowApplicantEdit
    );
    if (!updated) return res.status(404).json({ error: 'Application not found' });
    res.json(updated);
  });

  app.delete('/api/applications/:id', (req, res) => {
    const ok = dbStore.deleteApplication(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Application not found' });
    res.json({ ok: true });
  });

  // Vite or production static assets
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use('/job-cercular-', express.static(distDir));
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Recruitment server running on http://localhost:${PORT}`);
  });
}

startServer();

import express from 'express';
import multer from 'multer';
import { verifyAdmin } from '../middleware/auth.js';
import {
    uploadCertificates,
    getCertificateById,
    updateCertificate,
    deleteCertificate,
    getAllCertificates,
    getAnalytics
} from '../controllers/certificates.js';

const router = express.Router();

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});

const upload = multer({ storage: storage });

// Admin routes (all except verify)
router.post('/upload', verifyAdmin, upload.single('file'), uploadCertificates);
router.get('/', verifyAdmin, getAllCertificates);
router.put('/:id', verifyAdmin, updateCertificate);
router.delete('/:id', verifyAdmin, deleteCertificate);
router.get('/analytics', verifyAdmin, getAnalytics);

// Public route for verification
router.get('/verify/:id', getCertificateById);

export default router;

import Certificate from '../models/Certificate.js';
import xlsx from 'xlsx';
import fs from 'fs-extra';
import qrcode from 'qrcode';

export const uploadCertificates = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const filePath = req.file.path;
        const workbook = xlsx.readFile(filePath);
        const sheetName = workbook.SheetNames[0];
        const rows = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

        const results = {
            success: 0,
            failed: 0,
            errors: []
        };

        const certificates = [];

        for (const row of rows) {
            // Field mapping: Certificate ID, Student Name, Internship Domain, Start Date, End Date, Issue Date
            // Ensure consistency in headers (case insensitive or specific mapping)
            const certData = {
                certificateId: row['Certificate ID'] || row['certificateId'] || row.id,
                studentName: row['Student Name'] || row['studentName'] || row.name,
                internshipDomain: row['Internship Domain'] || row['internshipDomain'] || row.domain,
                startDate: new Date(row['Start Date'] || row['startDate']),
                endDate: new Date(row['End Date'] || row['endDate']),
                issueDate: new Date(row['Issue Date'] || row['issueDate'] || Date.now())
            };

            if (!certData.certificateId || !certData.studentName || !certData.internshipDomain || isNaN(certData.startDate) || isNaN(certData.endDate)) {
                results.failed++;
                results.errors.push(`Row missing or invalid fields: ${certData.studentName || 'Unknown Student'}`);
                continue;
            }

            certificates.push(certData);
        }

        if (certificates.length === 0 && results.failed === 0) {
            return res.status(400).json({ message: 'No valid rows found in file' });
        }

        // Try bulk insertion if we have any valid certificates
        if (certificates.length > 0) {
            try {
                const inserted = await Certificate.insertMany(certificates, { ordered: false });
                results.success = inserted.length;
            } catch (err) {
                if (err.writeErrors) {
                    results.success = err.result.nInserted;
                    results.failed += err.writeErrors.length;
                } else if (err.name === 'ValidationError') {
                    return res.status(400).json({ message: 'Validation failed', errors: err.errors });
                } else {
                    return res.status(500).json({ message: 'Bulk insertion failed', error: err.message });
                }
            }
        }

        // Cleanup file
        await fs.remove(filePath);

        res.status(200).json({ message: 'Upload processed', results });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getCertificateById = async (req, res) => {
    try {
        const { id } = req.params;
        const certificate = await Certificate.findOne({ certificateId: id });

        if (!certificate) {
            return res.status(404).json({ message: 'Certificate not found', status: 'Invalid' });
        }

        // Increment verification count
        certificate.metadata.verifyCount += 1;
        certificate.metadata.lastVerified = new Date();
        await certificate.save();

        // Generate QR Code data (for client to show)
        // Or store it once? Generating on the fly is fine too
        const qrContent = JSON.stringify({
            id: certificate.certificateId,
            name: certificate.studentName,
            domain: certificate.internshipDomain
        });
        const qrImage = await qrcode.toDataURL(qrContent);

        res.status(200).json({ ...certificate._doc, qrCode: qrImage, isValid: true });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getAllCertificates = async (req, res) => {
    try {
        const certs = await Certificate.find().sort({ createdAt: -1 });
        res.status(200).json(certs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateCertificate = async (req, res) => {
    try {
        const { id } = req.params;
        const updated = await Certificate.findOneAndUpdate(
            { certificateId: id },
            { $set: req.body },
            { new: true }
        );
        res.status(200).json(updated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteCertificate = async (req, res) => {
    try {
        const { id } = req.params;
        await Certificate.findOneAndDelete({ certificateId: id });
        res.status(200).json({ message: 'Certificate deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getAnalytics = async (req, res) => {
    try {
        const total = await Certificate.countDocuments();
        const verified = await Certificate.countDocuments({ 'metadata.verifyCount': { $gt: 0 } });
        const recent = await Certificate.find().sort({ createdAt: -1 }).limit(5);

        res.status(200).json({
            totalCertificates: total,
            totalVerified: verified,
            recentUploads: recent
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

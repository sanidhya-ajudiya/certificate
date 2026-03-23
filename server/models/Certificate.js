import mongoose from 'mongoose';

const certificateSchema = new mongoose.Schema({
    certificateId: { type: String, required: true, unique: true },
    studentName: { type: String, required: true },
    studentEmail: { type: String },
    internshipDomain: { type: String, required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    issueDate: { type: Date, default: Date.now },
    status: { type: String, enum: ['Valid', 'Invalid'], default: 'Valid' },
    qrCode: { type: String }, // Optional, could store QR data URI or just use ID to generate
    metadata: {
        lastVerified: { type: Date },
        verifyCount: { type: Number, default: 0 }
    }
}, { timestamps: true });

export default mongoose.model('Certificate', certificateSchema);

import mongoose from 'mongoose';
import { getAnalytics, getAllCertificates } from './controllers/certificates.js';
import dotenv from 'dotenv';

dotenv.config();

const test = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('DB Connected');
        
        const req = { 
            header: () => 'Bearer test' 
        };
        const res = {
            status: (code) => {
                console.log('Status:', code);
                return res;
            },
            json: (data) => {
                console.log('JSON Output:', data);
            }
        };
        
        console.log('Testing Analytics...');
        await getAnalytics(req, res);
        
        console.log('Testing Get All...');
        await getAllCertificates(req, res);
        
        process.exit(0);
    } catch (err) {
        console.error('TEST FAILED:', err);
        process.exit(1);
    }
};

test();

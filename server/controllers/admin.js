import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

export const loginAdmin = async (req, res) => {
    try {
        const { username, password } = req.body;

        const user = await User.findOne({ username });
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.status(200).json({ token, role: user.role, username: user.username });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Seeding admin account (one time)
export const seedAdmin = async (req, res) => {
    try {
        const adminExists = await User.findOne({ username: process.env.ADMIN_USERNAME });
        if (adminExists) {
            return res.status(400).json({ message: 'Admin already seeded' });
        }

        const newAdmin = new User({
            username: process.env.ADMIN_USERNAME || 'admin',
            password: process.env.ADMIN_PASSWORD || 'admin123',
            role: 'admin'
        });

        await newAdmin.save();
        res.status(201).json({ message: 'Admin seeded successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
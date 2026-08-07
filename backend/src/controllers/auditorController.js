import Auditor from '../models/auditor.js';
import bcrypt from 'bcryptjs';


export function getAuditor(req, res) {
    res.status(200).send("you have requested auditor");
}
export async function createAuditor(req, res) {
    try {
        const { first_name, last_name, email, password, phone, nid } = req.body;
        const existingAuditor = await Auditor.findOne({ email });
        if (existingAuditor) {
            return res.status(400).json({ success: false, message: 'Auditor already exists' });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const auditor = new Auditor({
            first_name,
            last_name,
            email,
            password: hashedPassword,
            phone,
            nid
        });
        await auditor.save();
        res.status(201).json({ success: true, message: 'Auditor created successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

export async function loginAuditor(req, res) {
    try {
        const { email, password } = req.body;
        const auditor = await Auditor.findOne({ email });
        if (!auditor) {
            return res.status(400).json({ success: false, message: 'Invalid credentials' });
        }
        const isMatch = await bcrypt.compare(password, auditor.password);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: 'Invalid credentials' });
        }
        res.status(200).json({ success: true, message: 'Login successful' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

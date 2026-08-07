import Tenant from '../models/tenant.js';
import bcrypt from 'bcryptjs';

export function gettenant(req, res) {
    res.status(200).send("you have requested tenant");
}
export async function createtenant(req, res) {
    try {
        const { first_name, last_name, email, password, phone, nid } = req.body;
        const existingTenant = await Tenant.findOne({ email });
        if (existingTenant) {
            return res.status(400).json({ success: false, message: 'Tenant already exists' });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const tenant = new Tenant({
            first_name,
            last_name,
            email,
            password: hashedPassword,
            phone,
            nid
        });
        await tenant.save();
        res.status(201).json({ success: true, message: 'Tenant created successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

export async function logintenant(req, res) {
    try {
        const { email, password } = req.body;
        const tenant = await Tenant.findOne({ email });
        if (!tenant) {
            return res.status(400).json({ success: false, message: 'Invalid credentials' });
        }
        const isMatch = await bcrypt.compare(password, tenant.password);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: 'Invalid credentials' });
        }
        res.status(200).json({ success: true, message: 'Login successful' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};


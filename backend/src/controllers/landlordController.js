import Landlord from '../models/landlord.js';
import bcrypt from 'bcryptjs';

export function getlandlord(req, res) {
    res.status(200).send("you have requested landlords");
}
export async function createlandlord(req, res) {
    try {
        const { first_name, last_name, email, password, phone, nid } = req.body;
        const existingLandlord = await Landlord.findOne({ email });
        if (existingLandlord) {
            return res.status(400).json({ success: false, message: 'Landlord already exists' });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const landlord = new Landlord({
            first_name,
            last_name,
            email,
            password: hashedPassword,
            phone,
            nid
        });
        await landlord.save();
        res.status(201).json({ success: true, message: 'Landlord created successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

export async function loginlandlord(req, res) {
    try {
        const { email, password } = req.body;
        const landlord = await Landlord.findOne({ email });
        if (!landlord) {
            return res.status(400).json({ success: false, message: 'Invalid credentials' });
        }
        const isMatch = await bcrypt.compare(password, landlord.password);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: 'Invalid credentials' });
        }
        res.status(200).json({ success: true, message: 'Login successful' });
    }catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
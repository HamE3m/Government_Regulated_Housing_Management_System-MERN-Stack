import Landlord from '../models/landlord.js';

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
        const landlord = new Landlord({
            first_name,
            last_name,
            email,
            password,
            phone,
            nid
        });
        await landlord.save();
        res.status(201).json({ success: true, message: 'Landlord created successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
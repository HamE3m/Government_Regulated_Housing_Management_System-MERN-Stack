import Auditor from '../models/auditor.js';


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
        const auditor = new Auditor({
            first_name,
            last_name,
            email,
            password,
            phone,
            nid
        });
        await auditor.save();
        res.status(201).json({ success: true, message: 'Auditor created successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

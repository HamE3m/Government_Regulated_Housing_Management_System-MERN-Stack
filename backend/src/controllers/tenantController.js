import Tenant from '../models/tenant.js';


export function getTenant(req, res) {
    res.status(200).send("you have requested tenant");
}
export async function createTenant(req, res) {
    try {
        const { first_name, last_name, email, password, phone, nid } = req.body;
        const existingTenant = await Tenant.findOne({ email });
        if (existingTenant) {
            return res.status(400).json({ success: false, message: 'Tenant already exists' });
        }
        const tenant = new Tenant({
            first_name,
            last_name,
            email,
            password,
            phone,
            nid
        });
        await tenant.save();
        res.status(201).json({ success: true, message: 'Tenant created successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

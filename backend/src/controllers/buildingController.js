import Building from '../models/building.js';

export function getBuilding(req, res) {
    res.status(200).send("you have requested building");
}
export async function createBuilding(req, res) {
    try {
        const { name, address, holdingNumber, legalDocument } = req.body;
        const existingBuilding = await Building.findOne({ name });
        if (existingBuilding) {
            return res.status(400).json({ success: false, message: 'Building already exists' });
        }
        const building = new Building({
            name,
            address,
            holdingNumber,
            legalDocument
        });
        await building.save();
        res.status(201).json({ success: true, message: 'Building created successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

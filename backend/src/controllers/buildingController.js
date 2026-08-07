import Building from '../models/building.js';

export function getBuilding(req, res) {
    res.status(200).send("you have requested building");
}
export async function createBuilding(req, res) {
    try {
        const { name, address, holdingNumber, total_apartments, legalDocument } = req.body;
        const existingBuilding = await Building.findOne({ name });
        if (existingBuilding) {
            return res.status(400).json({ success: false, message: 'Building already exists' });
        }
        const building = new Building({
            name,
            address,
            holdingNumber,
            total_apartments,
            legalDocument
        });
        await building.save();
        res.status(201).json({ success: true, message: 'Building created successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

export async function addApartmentToBuilding(req, res) {
    try {
        const { buildingId, apartmentId } = req.body;
        const building = await Building.findById(buildingId);
        if (!building) {
            return res.status(404).json({ success: false, message: 'Building not found' });
        }
        building.apartments.push(apartmentId);
        await building.save();
        res.status(200).json({ success: true, message: 'Apartment added to building successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

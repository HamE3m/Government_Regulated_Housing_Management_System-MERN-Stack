import Apartment from "../models/apartment.js";
import Tenant from "../models/tenant.js";

export function getApartments(req, res) {
    res.status(200).send("you have requested apartments");
}


export async function createApartment(req, res) {
    try {
const {
    unit,
    floor,
    building,
    bedrooms,
    bathrooms,
    squareFeet,
    rent
} = req.body;

const apartment = new Apartment({
    unit,
    floor,
    building,
    bedrooms,
    bathrooms,
    squareFeet,
    rent

});
        await apartment.save();
        res.status(201).json({ success: true, message: 'Apartment created successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};


export async function addTenantToApartment(req, res) {
    try {
        const { apartmentId, tenantId } = req.body;
        const apartment = await Apartment.findById(apartmentId);
        if (!apartment) {
            return res.status(404).json({
                success: false,
                message: "Apartment not found"
            });
        }
        const tenant = await Tenant.findById(tenantId);
        if (!tenant) {
            return res.status(404).json({
                success: false,
                message: "Tenant not found"
            });
        }
        apartment.tenant = tenantId;
        apartment.isOccupied = true;
        tenant.apartment = apartment._id;
        tenant.building = apartment.building;
        tenant.floor = apartment.floor;
        await apartment.save();
        await tenant.save();
        res.status(200).json({
            success: true,
            message: "Tenant assigned successfully."
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
}
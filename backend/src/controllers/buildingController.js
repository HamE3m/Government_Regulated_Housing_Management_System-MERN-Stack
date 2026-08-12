import Building from "../models/building.js";
import Landlord from "../models/landlord.js";

export function getBuilding(req, res) {
    res.status(200).send("you have requested building");
}

export async function createBuilding(req, res) {
    try {
        const {
            name,
            address,
            holdingNumber,
            total_apartments,
            legalDocument,
            landlordId
        } = req.body;

        // Check landlord
        const landlord = await Landlord.findById(landlordId);

        if (!landlord) {
            return res.status(404).json({
                success: false,
                message: "Landlord not found"
            });
        }

        // Check if building already exists
        const existingBuilding = await Building.findOne({ name });

        if (existingBuilding) {
            return res.status(400).json({
                success: false,
                message: "Building already exists"
            });
        }

        // Create building
        const building = new Building({
            name,
            address,
            holdingNumber,
            total_apartments,
            legalDocument,
            owner: landlordId
        });

        await building.save();

        // Add building to landlord
        landlord.buildings.push(building._id);

        await landlord.save();

        res.status(201).json({
            success: true,
            message: "Building created successfully",
            building
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
}


export async function addApartmentToBuilding(req, res) {
    try {
        const { buildingId, apartmentId } = req.body;

        const building = await Building.findById(buildingId);

        if (!building) {
            return res.status(404).json({
                success: false,
                message: "Building not found"
            });
        }

        building.apartments.push(apartmentId);

        await building.save();

        res.status(200).json({
            success: true,
            message: "Apartment added to building successfully"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
}
import Apartment from "../models/apartment.js";
import Tenant from "../models/tenant.js";
import Building from "../models/building.js";


// Get apartments
export function getApartments(req, res) {
    res.status(200).send("you have requested apartments");
}


// Create apartment
export async function createApartment(req, res) {
    try {
        const {
            unit,
            floor,
            building,
            bedrooms,
            bathrooms,
            squareFeet,
            rent,
            landlordId
        } = req.body;


        // Check whether landlord ID was provided
        if (!landlordId) {
            return res.status(400).json({
                success: false,
                message: "Landlord ID is required"
            });
        }


        // Find the building
        const buildingData = await Building.findById(building);

        if (!buildingData) {
            return res.status(404).json({
                success: false,
                message: "Building not found"
            });
        }


        // Check whether this building belongs to the landlord
        if (
            !buildingData.owner ||
            buildingData.owner.toString() !== landlordId
        ) {
            return res.status(403).json({
                success: false,
                message: "This building does not belong to this landlord"
            });
        }


        // Check whether apartment/unit already exists
        const existingApartment = await Apartment.findOne({
            unit,
            building
        });

        if (existingApartment) {
            return res.status(400).json({
                success: false,
                message: "This apartment already exists in this building"
            });
        }


        // Check apartment limit
        if (
            buildingData.total_apartments &&
            buildingData.apartments.length >= buildingData.total_apartments
        ) {
            return res.status(400).json({
                success: false,
                message: "This building has reached its apartment limit"
            });
        }


        // Create apartment
        const apartment = new Apartment({
            unit,
            floor,
            building,
            owner: landlordId,
            bedrooms,
            bathrooms,
            squareFeet,
            rent
        });


        await apartment.save();


        // Add apartment to building
        buildingData.apartments.push(apartment._id);

        await buildingData.save();


        res.status(201).json({
            success: true,
            message: "Apartment created successfully",
            apartment
        });


    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
}


// Add tenant to apartment
export async function addTenantToApartment(req, res) {

    try {

        const {
            apartmentId,
            tenantId
        } = req.body;


        // Find apartment
        const apartment = await Apartment.findById(apartmentId);

        if (!apartment) {
            return res.status(404).json({
                success: false,
                message: "Apartment not found"
            });
        }


        // Check whether apartment is already occupied
        if (apartment.isOccupied || apartment.tenant) {
            return res.status(400).json({
                success: false,
                message: "This apartment is already occupied"
            });
        }


        // Find tenant
        const tenant = await Tenant.findById(tenantId);

        if (!tenant) {
            return res.status(404).json({
                success: false,
                message: "Tenant not found"
            });
        }


        // Check whether tenant already has an apartment
        if (tenant.apartment) {
            return res.status(400).json({
                success: false,
                message: "This tenant is already assigned to an apartment"
            });
        }


        // Assign tenant to apartment
        apartment.tenant = tenantId;
        apartment.isOccupied = true;


        // Update tenant information
        tenant.apartment = apartment._id;
        tenant.building = apartment.building;


        // Save both documents
        await apartment.save();
        await tenant.save();


        res.status(200).json({
            success: true,
            message: "Tenant assigned successfully."
        });


    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
}
import Apartment from "../models/apartment.js";
import Tenant from "../models/tenant.js";
import Building from "../models/building.js";


export async function getApartments(req, res) {
    try {
        const { buildingId } = req.query;
        if (!buildingId) {
            return res.status(400).json({
                success: false,
                message: "Building ID is required"
            });
        }
        const apartments = await Apartment.find({
            building: buildingId
        }).populate(
            "tenant",
            "first_name last_name email"
        );
        res.status(200).json({
            success: true,
            apartments
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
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
            rent,
            landlordId
        } = req.body;

        // Check landlord ID
        if (!landlordId) {
            return res.status(400).json({
                success: false,
                message: "Landlord ID is required"
            });
        }

        // Find building
        const buildingData = await Building.findById(building);
        if (!buildingData) {
            return res.status(404).json({
                success: false,
                message: "Building not found"
            });
        }

        // Check building ownership
        if (
            !buildingData.owner ||
            buildingData.owner.toString() !== landlordId
        ) {
            return res.status(403).json({
                success: false,
                message: "This building does not belong to this landlord"
            });
        }

        // Check duplicate apartment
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


export async function addTenantToApartment(req, res) {
    try {
        const {
            apartmentId,
            tenantId,
            landlordId
        } = req.body;
        if (!apartmentId || !tenantId || !landlordId) {
            return res.status(400).json({
                success: false,
                message: "Apartment ID, tenant ID and landlord ID are required"
            });
        }

        // Find apartment
        const apartment = await Apartment.findById(apartmentId);
        if (!apartment) {
            return res.status(404).json({
                success: false,
                message: "Apartment not found"
            });
        }

        // Check apartment ownership
        if (
            !apartment.owner ||
            apartment.owner.toString() !== landlordId
        ) {
            return res.status(403).json({
                success: false,
                message: "This apartment does not belong to this landlord"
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

        // Check whether tenant already has apartment
        if (tenant.apartment) {
            return res.status(400).json({
                success: false,
                message: "This tenant is already assigned to an apartment"
            });
        }

        // Assign tenant
        apartment.tenant = tenantId;
        apartment.isOccupied = true;
        apartment.listingStatus = "rented";

        // Update tenant
        tenant.apartment = apartment._id;
        tenant.building = apartment.building;

        // Save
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


export async function createApartmentListing(req, res) {
    try {
        const {
            apartmentId,
            landlordId,
            rent,
            images,
            listingDescription,
            availableFrom
        } = req.body;

        // Required fields
        if (
            !apartmentId ||
            !landlordId ||
            rent === undefined ||
            !availableFrom
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Apartment ID, landlord ID, rent and availability date are required"
            });
        }

        // Find apartment
        const apartment = await Apartment.findById(apartmentId);

        if (!apartment) {
            return res.status(404).json({
                success: false,
                message: "Apartment not found"
            });
        }

        // Check apartment ownership
        if (
            !apartment.owner ||
            apartment.owner.toString() !== landlordId
        ) {
            return res.status(403).json({
                success: false,
                message: "This apartment does not belong to this landlord"
            });
        }

        // Check rent
        if (rent <= 0) {
            return res.status(400).json({
                success: false,
                message: "Rent must be greater than 0"
            });
        }

        // Validate availability date
        const availabilityDate = new Date(availableFrom);

        if (isNaN(availabilityDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Invalid availability date"
            });
        }

        // Check whether already listed
        if (apartment.listingStatus === "listed") {
            return res.status(400).json({
                success: false,
                message: "This apartment is already listed"
            });
        }

        // Create listing
        apartment.rent = rent;
        apartment.images = images || [];
        apartment.listingDescription = listingDescription || "";
        apartment.availableFrom = availabilityDate;
        apartment.listingStatus = "listed";

        await apartment.save();
        res.status(200).json({
            success: true,
            message: "Apartment listed for rent successfully",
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


export async function updateApartmentListing(req, res) {
    try {
        const {
            rent,
            images,
            listingDescription,
            availableFrom,
            landlordId
        } = req.body;
        const apartmentId = req.params.id;

        if (!apartmentId || !landlordId) {
            return res.status(400).json({
                success: false,
                message: "Apartment ID and landlord ID are required"
            });
        }

        // Find apartment
        const apartment = await Apartment.findById(apartmentId);
        if (!apartment) {
            return res.status(404).json({
                success: false,
                message: "Apartment not found"
            });
        }

        // Check ownership
        if (
            !apartment.owner ||
            apartment.owner.toString() !== landlordId
        ) {
            return res.status(403).json({
                success: false,
                message: "This apartment does not belong to this landlord"
            });
        }

        // Check listing
        if (apartment.listingStatus !== "listed") {
            return res.status(400).json({
                success: false,
                message: "This apartment is not currently listed"
            });
        }

        // Update rent
        if (rent !== undefined) {
            if (rent <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Rent must be greater than 0"
                });
            }
            apartment.rent = rent;
        }

        // Update images
        if (images !== undefined) {
            apartment.images = images;
        }

        // Update description
        if (listingDescription !== undefined) {
            apartment.listingDescription = listingDescription;
        }

        // Update availability date
        if (availableFrom !== undefined) {
            const availabilityDate = new Date(availableFrom);
            if (isNaN(availabilityDate.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid availability date"
                });
            }
            apartment.availableFrom = availabilityDate;
        }

        await apartment.save();

        res.status(200).json({
            success: true,
            message: "Apartment listing updated successfully",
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


export async function removeApartmentListing(req, res) {
    try {
        const {
            landlordId
        } = req.body;
        const apartmentId = req.params.id;
        if (!apartmentId || !landlordId) {
            return res.status(400).json({
                success: false,
                message: "Apartment ID and landlord ID are required"
            });
        }
        // Find apartment
        const apartment = await Apartment.findById(apartmentId);
        if (!apartment) {
            return res.status(404).json({
                success: false,
                message: "Apartment not found"
            });
        }

        // Check ownership
        if (
            !apartment.owner ||
            apartment.owner.toString() !== landlordId
        ) {
            return res.status(403).json({
                success: false,
                message: "This apartment does not belong to this landlord"
            });
        }

        // Check listing
        if (apartment.listingStatus !== "listed") {
            return res.status(400).json({
                success: false,
                message: "This apartment is not currently listed"
            });
        }

        // Remove listing
        apartment.listingStatus = "not_listed";
        apartment.images = [];
        apartment.listingDescription = "";
        apartment.availableFrom = null;
        await apartment.save();
        res.status(200).json({
            success: true,
            message: "Apartment listing removed successfully"
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
}


export async function getRentalListings(req, res) {
    try {
        const apartments = await Apartment.find({
            listingStatus: "listed"
        })
        .populate(
            "building",
            "name address holdingNumber total_apartments verificationStatus"
        )
        .populate(
            "owner",
            "first_name last_name"
        );

        res.status(200).json({
            success: true,
            apartments
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
}
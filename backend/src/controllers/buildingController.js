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

        // =====================================================
        // GET LOCATION FROM NOMINATIM EXTERNAL API
        // =====================================================

        let latitude = null;
        let longitude = null;

        if (address) {
            try {
                const encodedAddress = encodeURIComponent(address);

                const response = await fetch(
                    `https://nominatim.openstreetmap.org/search?q=${encodedAddress}&format=jsonv2&limit=1`,
                    {
                        headers: {
                            "User-Agent": "CSE471-Landlord-Management-System/1.0"
                        }
                    }
                );

                if (response.ok) {
                    const locationData = await response.json();

                    if (locationData.length > 0) {
                        latitude = parseFloat(locationData[0].lat);
                        longitude = parseFloat(locationData[0].lon);

                        console.log(
                            "Location found:",
                            latitude,
                            longitude
                        );
                    } else {
                        console.log(
                            "No location found for address:",
                            address
                        );
                    }
                } else {
                    console.error(
                        "Nominatim API error:",
                        response.status,
                        response.statusText
                    );
                }

            } catch (apiError) {
                console.error(
                    "Nominatim API request failed:",
                    apiError.message
                );

                // Building creation will continue
                // even if the external API fails
            }
        }

        // =====================================================
        // CREATE BUILDING
        // =====================================================

        const building = new Building({
            name,
            address,
            holdingNumber,
            total_apartments,
            legalDocument,
            latitude,
            longitude,
            owner: landlordId
        });

        await building.save();

        // Add building to landlord
        landlord.buildings.push(building._id);

        await landlord.save();

        // =====================================================
        // RESPONSE
        // =====================================================

        res.status(201).json({
            success: true,
            message: "Building created successfully",
            building
        });

    } catch (error) {
        console.error("BUILDING CREATION ERROR:", error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
}

export async function addApartmentToBuilding(req, res) {
    try {
        const {
            buildingId,
            apartmentId
        } = req.body;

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
        console.error("ADD APARTMENT ERROR:", error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
}
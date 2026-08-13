import Building from '../models/building.js';
import Landlord from '../models/landlord.js';
import bcrypt from 'bcryptjs';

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
        const hashedPassword = await bcrypt.hash(password, 10);
        const landlord = new Landlord({
            first_name,
            last_name,
            email,
            password: hashedPassword,
            phone,
            nid
        });
        await landlord.save();
        res.status(201).json({ success: true, message: 'Landlord created successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

export async function loginlandlord(req, res) {
    try {
        const { email, password } = req.body;

        const landlord = await Landlord.findOne({ email })
            .populate("buildings");

        if (!landlord) {
            return res.status(400).json({
                success: false,
                message: "Invalid credentials"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            landlord.password
        );

        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: "Invalid credentials"
            });
        }

        res.status(200).json({
            success: true,
            landlord: {
                _id: landlord._id,
                first_name: landlord.first_name,
                last_name: landlord.last_name,
                email: landlord.email,
                phone: landlord.phone,
                buildings: landlord.buildings
            }
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
}
export async function addBuildingToLandlord(req, res) {
    try {
        const { landlordId, buildingId } = req.body;

        const landlord = await Landlord.findById(landlordId);

        if (!landlord) {
            return res.status(404).json({
                success: false,
                message: 'Landlord not found'
            });
        }

        const building = await Building.findById(buildingId);

        if (!building) {
            return res.status(404).json({
                success: false,
                message: 'Building not found'
            });
        }

        landlord.buildings.push(buildingId);
        building.owner = landlordId;

        await landlord.save();
        await building.save();

        res.status(200).json({
            success: true,
            message: 'Building added to landlord successfully'
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
}
export async function makeAnnouncement(req, res) {
    try {
        const { landlordId, buildingId, announcement } = req.body;

        // Check if landlord exists
        const landlord = await Landlord.findById(landlordId);

        if (!landlord) {
            return res.status(404).json({
                success: false,
                message: 'Landlord not found'
            });
        }

        // Check if the building exists
        const building = await Building.findById(buildingId);

        if (!building) {
            return res.status(404).json({
                success: false,
                message: 'Building not found'
            });
        }

        // Check if this building belongs to the landlord
        if (!landlord.buildings.includes(buildingId)) {
            return res.status(403).json({
                success: false,
                message: 'You are not the owner of this building'
            });
        }

        // Check announcement is not empty
        if (!announcement || announcement.trim() === '') {
            return res.status(400).json({
                success: false,
                message: 'Announcement cannot be empty'
            });
        }

        // Save announcement to building
        building.announcement = announcement;

        await building.save();

        res.status(200).json({
            success: true,
            message: 'Announcement posted successfully',
            announcement: building.announcement
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
}
export async function deleteAnnouncement(req, res) {
    try {
        const { landlordId, buildingId } = req.body;

        // Check if landlord exists
        const landlord = await Landlord.findById(landlordId);

        if (!landlord) {
            return res.status(404).json({
                success: false,
                message: 'Landlord not found'
            });
        }

        // Check if building exists
        const building = await Building.findById(buildingId);

        if (!building) {
            return res.status(404).json({
                success: false,
                message: 'Building not found'
            });
        }

        // Check if this building belongs to the landlord
        if (!landlord.buildings.includes(buildingId)) {
            return res.status(403).json({
                success: false,
                message: 'You are not the owner of this building'
            });
        }

        // Check if there is an announcement
        if (!building.announcement) {
            return res.status(400).json({
                success: false,
                message: 'No announcement to delete'
            });
        }

        // Delete announcement
        building.announcement = null;

        await building.save();

        res.status(200).json({
            success: true,
            message: 'Announcement deleted successfully'
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
}
    

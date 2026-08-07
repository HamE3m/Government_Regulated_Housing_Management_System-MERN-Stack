import Auditor from '../models/auditor.js';
import Building from '../models/building.js';
import bcrypt from 'bcryptjs';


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
        const hashedPassword = await bcrypt.hash(password, 10);
        const auditor = new Auditor({
            first_name,
            last_name,
            email,
            password: hashedPassword,
            phone,
            nid
        });
        await auditor.save();
        res.status(201).json({ success: true, message: 'Auditor created successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};


export async function loginAuditor(req, res) {
    try {
        const { email, password } = req.body;
        const auditor = await Auditor.findOne({ email });
        if (!auditor) {
            return res.status(400).json({
                success: false,
                message: "Invalid credentials"
            });
        }
        const isMatch = await bcrypt.compare(password, auditor.password);
        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: "Invalid credentials"
            });
        }
        res.status(200).json({
            success: true,
            message: "Login successful",
            auditor: {
                _id: auditor._id,
                first_name: auditor.first_name,
                last_name: auditor.last_name,
                email: auditor.email,
                phone: auditor.phone,
                nid: auditor.nid,
                profilePicture: auditor.profilePicture
            }
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
}


export async function getPendingBuildings(req, res) {
    try {
        const buildings = await Building.find({
            verificationStatus: "pending"
        }).populate("owner", "first_name last_name email");
        res.status(200).json({
            success: true,
            buildings
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
}


export async function verifyBuilding(req, res) {
    try {
        const { id } = req.params;
        const { status } = req.body;
        if (!["verified", "rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid status"
            });
        }
        const building = await Building.findById(id);
        if (!building) {
            return res.status(404).json({
                success: false,
                message: "Building not found"
            });
        }
        building.verificationStatus = status;
        await building.save();
        res.status(200).json({
            success: true,
            message: "Verification status updated.",
            building
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }
}

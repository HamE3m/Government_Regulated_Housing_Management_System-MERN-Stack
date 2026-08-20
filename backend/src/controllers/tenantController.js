import Tenant from '../models/tenant.js';
import bcrypt from 'bcryptjs';

export async function gettenant(req, res) {
    try {
        const tenants = await Tenant.find({})
            .select("-password");

        res.status(200).json({
            success: true,
            tenants
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
}


export async function createtenant(req, res) {
    try {
        const { first_name, last_name, email, password, phone, nid } = req.body;
        const existingTenant = await Tenant.findOne({ email });
        if (existingTenant) {
            return res.status(400).json({ success: false, message: 'Tenant already exists' });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const tenant = new Tenant({
            first_name,
            last_name,
            email,
            password: hashedPassword,
            phone,
            nid
        });
        await tenant.save();
        res.status(201).json({ success: true, message: 'Tenant created successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

export async function logintenant(req, res) {
    try {
        const { email, password } = req.body;

        const tenant = await Tenant.findOne({ email })
            .populate("building")
            .populate(
                "apartment",
                "unit floor bedrooms bathrooms squareFeet rent desco_account"
            );

        if (!tenant) {
            return res.status(400).json({
                success: false,
                message: "Invalid credentials"
            });
        }

        const isMatch = await bcrypt.compare(password, tenant.password);

        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: "Invalid credentials"
            });
        }

        res.status(200).json({
            success: true,
            tenant: {
                _id: tenant._id,
                first_name: tenant.first_name,
                last_name: tenant.last_name,
                email: tenant.email,
                phone: tenant.phone,
                nid: tenant.nid,
                building: tenant.building,
                apartment: tenant.apartment
            }
        });

    } catch (error) {
        console.error("Tenant login error:", error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
}


export async function getTenantAnnouncement(req, res) {
    try {
        const { tenantId } = req.params;

        // Find tenant and get their building
        const tenant = await Tenant.findById(tenantId)
            .populate("building");

        if (!tenant) {
            return res.status(404).json({
                success: false,
                message: "Tenant not found"
            });
        }

        // Check if tenant is assigned to a building
        if (!tenant.building) {
            return res.status(404).json({
                success: false,
                message: "Tenant is not assigned to a building"
            });
        }

        res.status(200).json({
            success: true,
            announcement: tenant.building.announcement || null
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
}


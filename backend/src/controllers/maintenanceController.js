import Maintenance from "../models/maintenance.js";
import Tenant from "../models/tenant.js";
import mongoose from "mongoose";
import { notifyLandlordAboutMaintenance } from "../services/notificationService.js";

// Tenant creates maintenance request

export async function createMaintenanceRequest(req, res) {

    try {

        const {
            tenantId,
            issue,
            description
        } = req.body;


        // Find tenant and get building/apartment information
        const tenant = await Tenant.findById(tenantId)
            .populate("building")
            .populate("apartment");


        if (!tenant) {

            return res.status(404).json({
                success: false,
                message: "Tenant not found"
            });

        }


        if (!tenant.building) {

            return res.status(400).json({
                success: false,
                message: "Tenant is not assigned to a building"
            });

        }


        // Create maintenance request

        const maintenance = new Maintenance({

            tenant: tenant._id,

            landlord: tenant.building.owner,

            building: tenant.building._id,

            apartment: tenant.apartment._id,

            issue,

            description

        });


        await maintenance.save();
        await notifyLandlordAboutMaintenance(maintenance);

        res.status(201).json({

            success: true,

            message: "Maintenance request submitted successfully",

            maintenance

        });


    } catch (error) {

        console.error(error);

        res.status(500).json({

            success: false,

            message: "Server error"

        });

    }

}



// Landlord views maintenance requests

export async function getLandlordMaintenance(req, res) {

    try {

        const { landlordId } = req.params;


if (!mongoose.Types.ObjectId.isValid(landlordId)) {
    return res.status(400).json({
        success: false,
        message: "Invalid landlord ID"
    });
}


const requests = await Maintenance.find({
    landlord: new mongoose.Types.ObjectId(landlordId)
})
        .populate("tenant")
        .populate("building")
        .populate("apartment");


        res.status(200).json({

            success: true,

            requests

        });


    } catch (error) {

        console.error("MAINTENANCE ERROR:", error);

        res.status(500).json({

        success: false,

        message: error.message

        });

    }

}
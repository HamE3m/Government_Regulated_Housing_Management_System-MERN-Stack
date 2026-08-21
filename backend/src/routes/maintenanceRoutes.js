import express from "express";

import {
    createMaintenanceRequest,
    getLandlordMaintenance
} from "../controllers/maintenanceController.js";


const router = express.Router();


// Tenant creates maintenance request
router.post(
    "/create",
    createMaintenanceRequest
);


// Landlord views maintenance requests
router.get(
    "/landlord/:landlordId",
    getLandlordMaintenance
);


export default router;
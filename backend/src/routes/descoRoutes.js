import express from "express";

import {
    getApartmentUtilityInfo,
    getApartmentRechargeHistory,
    getApartmentUsageHistory,
    linkDescoAccount
} from "../controllers/descoController.js";

const router = express.Router();

// Get DESCO account balance
router.get(
    "/apartment/:apartmentId",
    getApartmentUtilityInfo
);

// Get recharge history
router.get(
    "/apartment/:apartmentId/recharge-history",
    getApartmentRechargeHistory
);

// Get daily usage history
router.get(
    "/apartment/:apartmentId/usage-history",
    getApartmentUsageHistory
);

// Link DESCO account
router.put(
    "/apartment/:apartmentId/link",
    linkDescoAccount
);

export default router;
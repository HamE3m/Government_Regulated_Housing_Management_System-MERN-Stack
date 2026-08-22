import express from "express";
import { getApartmentUtilityInfo, getApartmentRechargeHistory, getApartmentUsageHistory, linkDescoAccount} from "../controllers/descoController.js";

const router = express.Router();

router.get( "/apartment/:apartmentId", getApartmentUtilityInfo);
router.get( "/apartment/:apartmentId/recharge-history", getApartmentRechargeHistory);
router.get( "/apartment/:apartmentId/usage-history", getApartmentUsageHistory);
router.put( "/apartment/:apartmentId/link", linkDescoAccount);

export default router;
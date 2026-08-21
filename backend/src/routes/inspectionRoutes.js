import express from "express";
import {getAllBuildingsForInspection,createInspection,getLandlordInspections} from "../controllers/inspectionController.js";

const router = express.Router();

router.get("/buildings",getAllBuildingsForInspection);
router.post("/",createInspection);
router.get("/landlord/:landlordId",getLandlordInspections);

export default router;
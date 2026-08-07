import express from "express";
import { getBuilding, createBuilding } from "../controllers/buildingController.js";

const router = express.Router();

router.get("/", getBuilding);
router.post("/", createBuilding);

export default router;
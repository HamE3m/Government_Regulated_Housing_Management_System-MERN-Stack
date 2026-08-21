import express from "express";

import {
    getBuilding,
    createBuilding,
    addApartmentToBuilding
} from "../controllers/buildingController.js";

const router = express.Router();

router.get("/", getBuilding);

router.post("/", createBuilding);

router.post("/add_apartment", addApartmentToBuilding);

export default router;
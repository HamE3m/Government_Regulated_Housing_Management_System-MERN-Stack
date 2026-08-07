import express from "express";
import { getApartments, createApartment } from "../controllers/apartmentController.js";

const router = express.Router();

router.get("/", getApartments);
router.post("/", createApartment);

export default router;
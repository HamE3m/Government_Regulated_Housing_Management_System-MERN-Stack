import express from "express";

import {
    getApartments,
    createApartment,
    addTenantToApartment
} from "../controllers/apartmentController.js";


const router = express.Router();


router.get("/", getApartments);

router.post("/", createApartment);

router.post("/add_tenant", addTenantToApartment);


export default router;
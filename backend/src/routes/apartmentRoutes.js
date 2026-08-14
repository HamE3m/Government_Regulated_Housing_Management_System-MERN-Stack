import express from "express";

import {
    getApartments,
    createApartment,
    addTenantToApartment,
    createApartmentListing,
    updateApartmentListing,
    removeApartmentListing,
    getRentalListings
} from "../controllers/apartmentController.js";

const router = express.Router();

router.get("/", getApartments);
router.post("/", createApartment);
router.post("/add_tenant", addTenantToApartment);
router.post("/create_listing", createApartmentListing);
router.put("/update_listing/:id", updateApartmentListing);
router.delete("/remove_listing/:id", removeApartmentListing);
router.get("/rental-listings", getRentalListings);


export default router;
import express from "express";

import {
  createComplaint,
  getTenantComplaints,
  getLandlordComplaints,
  updateComplaint
} from "../controllers/complaintController.js";

const router = express.Router();

router.post("/", createComplaint);

router.get("/tenant/:tenantId", getTenantComplaints);

router.get("/landlord/:landlordId", getLandlordComplaints);

router.put("/:complaintId", updateComplaint);

export default router;
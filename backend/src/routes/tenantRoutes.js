import express from "express";
import { getTenant, createTenant } from "../controllers/tenantController.js";

const router = express.Router();

router.get("/", getTenant);
router.post("/", createTenant);
//router.post('/login', loginTenant);
//router.put('/:id', updateTenant);

export default router;
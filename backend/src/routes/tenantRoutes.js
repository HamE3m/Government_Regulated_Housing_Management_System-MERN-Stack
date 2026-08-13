import express from "express";
import { gettenant, createtenant, logintenant,getTenantAnnouncement} from "../controllers/tenantController.js";


const router = express.Router();

router.get("/", gettenant);
router.post("/", createtenant);
router.post('/login', logintenant);
router.get("/:tenantId/announcement", getTenantAnnouncement);
//router.put('/:id', updatetenant);

export default router;
import express from "express";
import { getlandlord, createlandlord, loginlandlord, addBuildingToLandlord,makeAnnouncement,deleteAnnouncement } from "../controllers/landlordController.js";

const router = express.Router();

router.get("/", getlandlord);
router.post("/", createlandlord);
router.post('/login', loginlandlord);
router.post('/add_building', addBuildingToLandlord);
router.post('/announcement', makeAnnouncement);
router.delete('/announcement', deleteAnnouncement);
//router.put('/:id', updatelandlord);

export default router;
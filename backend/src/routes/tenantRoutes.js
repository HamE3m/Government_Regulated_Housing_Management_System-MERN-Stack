import express from "express";
import { gettenant, createtenant, logintenant} from "../controllers/tenantController.js";

const router = express.Router();

router.get("/", gettenant);
router.post("/", createtenant);
router.post('/login', logintenant);

//router.put('/:id', updatetenant);

export default router;
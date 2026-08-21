import express from "express";
import { paymentCreate, call_back,getPaymentHistory  } from "../controllers/paymentController.js";
import middleware from "../middleware/middleware.js";

const router = express.Router();

router.post("/", middleware.bkash_auth, paymentCreate);
router.get('/callback',middleware.bkash_auth, call_back)
router.get("/history/:tenantId",getPaymentHistory);
export default router;
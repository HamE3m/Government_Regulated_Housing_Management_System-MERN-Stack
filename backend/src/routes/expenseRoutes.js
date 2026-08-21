import express from "express";
import {
    createExpense,
    getLandlordExpenses,
    getLandlordExpenseTotal,
    deleteExpense
} from "../controllers/expenseController.js";


const router = express.Router();


router.post("/", createExpense);

router.get("/landlord/:landlordId", getLandlordExpenses);

router.get("/landlord/:landlordId/total", getLandlordExpenseTotal);

router.delete("/:expenseId", deleteExpense);

export default router;
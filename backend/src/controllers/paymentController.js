import axios from "axios";
import { v4 as uuidv4 } from "uuid";
import paymentModel from "../models/payment.js";
import { notifyLandlordAboutRentPayment } from "../services/notificationService.js";

function getBkashHeaders(token) {
    return {
        "Content-Type": "application/json",
        Accept: "application/json",
        authorization: token,
        "x-app-key": process.env.bkash_api_key
    };
}

export async function paymentCreate(req, res) {
    try {
        const { amount, tenantId } = req.body;

        if (!amount || !tenantId) {
            return res.status(400).json({
                success: false,
                message: "Amount and tenantId are required"
            });
        }

        const headers = getBkashHeaders(req.bkash_token);

        const { data } = await axios.post(
            process.env.bkash_create_payment_url,
            {
                mode: "0011",
                payerReference: " ",
                callbackURL:
                    "http://localhost:5001/api/payment/callback",
                amount: amount,
                currency: "BDT",
                intent: "sale",
                merchantInvoiceNumber:
                    "Inv" + uuidv4().substring(0, 5)
            },
            {
                headers
            }
        );
        await paymentModel.create({
            userId: tenantId,
            amount: amount,
            paymentID: data.paymentID,
            status: "pending"
        });

        res.status(200).json({
            success: true,
            bkash_URL: data.bkashURL
        });

    } catch (error) {
        console.error("Payment creation error:", error);

        res.status(500).json({
            success: false,
            message: "Payment creation failed",
            error: error.message
        });
    }
}

export async function call_back(req, res) {
    const { paymentID, status } = req.query;

    if (status === "cancel" || status === "failure") {
        return res.redirect(
            `http://localhost:5173/tenantdashboard??message=${status}`
        );
    }

    if (status === "success") {
        try {
            const payment = await paymentModel.findOne({
                paymentID: paymentID
            });

            if (!payment) {
                return res.redirect(
                    `http://localhost:5173/tenantdashboard?message=Payment record not found`
                );
            }

            const headers = getBkashHeaders(req.bkash_token);

            const { data } = await axios.post(
                process.env.bkash_execute_payment_url,
                { paymentID },
                { headers }
            );

            if (data && data.statusCode === "0000") {

                // Update the existing payment
                payment.amount = data.amount;
                payment.trxID = data.trxID;
                payment.date = data.paymentExecutionTime;
                payment.status = "completed";

                await payment.save();
                await notifyLandlordAboutRentPayment(payment);
                return res.redirect(
                    `http://localhost:5173/tenantdashboard?message=Payment successful`
                );
            }

            payment.status = "failed";
            await payment.save();

            return res.redirect(
                `http://localhost:5173/tenantdashboard?message=${data.statusMessage}`
            );

        } catch (error) {
            console.error("Callback error:", error);

            return res.redirect(
                `http://localhost:5173/tenantdashboard?message=${error.message}`
            );
        }
    }
}

export async function getPaymentHistory(req, res) {
try {
    const { tenantId } = req.params;

    const payments = await paymentModel
        .find({ userId: tenantId });

    res.status(200).json({
        success: true,
        payments
    });

} catch (error) {

    console.error(error);

    res.status(500).json({
        success: false,
        message: "Failed to fetch payment history"
    });
}
}
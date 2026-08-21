    import axios from "axios";
    import { v4 as uuidv4 } from "uuid";
    import paymentModel from "../models/payment.js";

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
            const { amount } = req.body;

            if (!amount) {
                return res.status(400).json({
                    success: false,
                    message: "Amount is required"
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

            res.status(200).json({
                success: true,
                bkash_URL: data.bkashURL
            });

        } catch (error) {
            console.error(error);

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
                return res.redirect(`http://localhost:5173/error?message=${status}`);
            }
            if (status === "success") {
                try {
                    const headers = getBkashHeaders(req.bkash_token);
                    const {data} = await axios.post(process.env.bkash_execute_payment_url,
                        {paymentID}, {headers}
                    );
                    if (data && data.statusCode === "0000") {
                        await paymentModel.create({
                            userId: data.tenantId,
                            amount: data.amount,
                            trxID: data.trxID,
                            paymentID,
                            date: data.paymentExecutionTime
                        });
                        return res.redirect(`http://localhost:5173/tenantdashboard?message=Payment successful`);
                    }
                    else {
                        return res.redirect(`http://localhost:5173/tenantdashboard?message=${data.statusMessage}`);
                    }
                }catch (error) {
                    return res.redirect(`http://localhost:5173/tenantdashboard?message=${error.message}`);
                }
            }
    }

    export async function getPaymentHistory(req, res) {
    try {
        const { tenantId } = req.params;

        const payments = await paymentModel
            .find({ userId: tenantId })
            .sort({ createdAt: -1 });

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
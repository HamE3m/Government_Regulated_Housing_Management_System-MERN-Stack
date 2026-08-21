import Apartment from "../models/apartment.js";

import {
    getBalance,
    getRechargeHistory,
    getUsageHistory,
    getCustomerInfo
} from "../services/descoService.js";

// Simple in-memory cache
// key = apartmentId
// value = { data, time }
const cache = {};

const CACHE_TIME = 30 * 60 * 1000; // 30 minutes

const isCacheFresh = (entry) => {
    return entry && Date.now() - entry.time < CACHE_TIME;
};


// GET /api/desco/apartment/:apartmentId
// Gets DESCO account balance
export const getApartmentUtilityInfo = async (req, res) => {
    try {
        const apartmentId = req.params.apartmentId;

        const apartment = await Apartment.findById(apartmentId);

        if (!apartment) {
            return res.status(404).json({
                success: false,
                message: "Apartment not found"
            });
        }

        if (!apartment.desco_account) {
            return res.status(200).json({
                success: false,
                message: "No DESCO account linked"
            });
        }

        // Use cache if available
        if (isCacheFresh(cache[apartmentId])) {
            return res.status(200).json({
                success: true,
                cached: true,
                data: cache[apartmentId].data
            });
        }

        const accountNo = apartment.desco_account;

        // Get balance and customer information
        const balance = await getBalance(accountNo);
        const customer = await getCustomerInfo(accountNo);

        if (!balance) {
            return res.status(502).json({
                success: false,
                message: "Failed to fetch balance from DESCO"
            });
        }

        const data = {
            balance,
            customer
        };

        // Save to cache
        cache[apartmentId] = {
            data,
            time: Date.now()
        };

        return res.status(200).json({
            success: true,
            cached: false,
            data
        });

    } catch (error) {
        console.error(
            "Error fetching DESCO info:",
            error.message
        );

        const apartmentId = req.params.apartmentId;

        // Return old data if DESCO is temporarily unavailable
        if (cache[apartmentId]) {
            return res.status(200).json({
                success: true,
                cached: true,
                stale: true,
                data: cache[apartmentId].data
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to fetch DESCO info"
        });
    }
};


// GET /api/desco/apartment/:apartmentId/recharge-history
export const getApartmentRechargeHistory = async (req, res) => {
    try {
        const apartment = await Apartment.findById(
            req.params.apartmentId
        );

        if (!apartment) {
            return res.status(404).json({
                success: false,
                message: "Apartment not found"
            });
        }

        if (!apartment.desco_account) {
            return res.status(200).json({
                success: false,
                message: "No DESCO account linked"
            });
        }

        const today = new Date();

        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(today.getMonth() - 6);

        const formatDate = (date) =>
            date.toISOString().split("T")[0];

        const history = await getRechargeHistory(
            apartment.desco_account,
            formatDate(sixMonthsAgo),
            formatDate(today)
        );

        if (!history) {
            return res.status(502).json({
                success: false,
                message: "Failed to fetch recharge history from DESCO"
            });
        }

        return res.status(200).json({
            success: true,
            history
        });

    } catch (error) {
        console.error(
            "Error fetching recharge history:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Failed to fetch recharge history"
        });
    }
};


// GET /api/desco/apartment/:apartmentId/usage-history
export const getApartmentUsageHistory = async (req, res) => {
    try {
        const apartment = await Apartment.findById(
            req.params.apartmentId
        );

        if (!apartment) {
            return res.status(404).json({
                success: false,
                message: "Apartment not found"
            });
        }

        if (!apartment.desco_account) {
            return res.status(200).json({
                success: false,
                message: "No DESCO account linked"
            });
        }

        const today = new Date();

        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(today.getDate() - 30);

        const formatDate = (date) =>
            date.toISOString().split("T")[0];

        const usage = await getUsageHistory(
            apartment.desco_account,
            formatDate(thirtyDaysAgo),
            formatDate(today)
        );

        if (!usage) {
            return res.status(502).json({
                success: false,
                message: "Failed to fetch usage history from DESCO"
            });
        }

        return res.status(200).json({
            success: true,
            usage
        });
    } catch (error) {
        console.error(
            "Error fetching usage history:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Failed to fetch usage history"
        });
    }
};


// PUT /api/desco/apartment/:apartmentId/link
// body: { desco_account: string }
export const linkDescoAccount = async (req, res) => {
    try {
        const { desco_account } = req.body;

        if (!desco_account) {
            return res.status(400).json({
                success: false,
                message: "desco_account is required"
            });
        }

        const apartment = await Apartment.findByIdAndUpdate(
            req.params.apartmentId,
            { desco_account },
            { new: true }
        );

        if (!apartment) {
            return res.status(404).json({
                success: false,
                message: "Apartment not found"
            });
        }

        // Clear cache because account changed
        delete cache[req.params.apartmentId];

        return res.status(200).json({
            success: true,
            message: "DESCO account linked successfully",
            apartment
        });

    } catch (error) {
        console.error(
            "Error linking DESCO account:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Failed to link DESCO account"
        });
    }
};
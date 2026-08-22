import Apartment from "../models/apartment.js";
import { getBalance, getRechargeHistory, getUsageHistory, getCustomerInfo} from "../services/descoService.js";

const cache = {}; // caching Desco account info for apartments to reduce API calls
const CACHE_TIME = 30 * 60 * 1000; // 30 minutes refresh time for cache

const isCacheFresh = (entry) => {
    return entry && Date.now() - entry.time < CACHE_TIME;
};


export const getApartmentUtilityInfo = async (req, res) => {
    try {
        const apartmentId = req.params.apartmentId; // Get apartmentId from request
        const apartment = await Apartment.findById(apartmentId); // Fetch apartment object using the apartmentId
        if (!apartment) {
            return res.status(404).json({success: false, message: "Apartment not found"});
        }
        if (!apartment.desco_account) { 
            return res.status(200).json({success: false, message: "No DESCO account linked"});
        }
        if (isCacheFresh(cache[apartmentId])) {
            return res.status(200).json({success: true, cached: true, data: cache[apartmentId].data});
        }

        const accountNo = apartment.desco_account; // Fetch Desco account number from apartment object
        const balance = await getBalance(accountNo); //get balance from Desco service
        const customer = await getCustomerInfo(accountNo); //get customer info from Desco service

        if (!balance) { //balance exists?
            return res.status(502).json({success: false, message: "Failed to fetch balance from DESCO"});
        }
        const data = { balance, customer};
        cache[apartmentId] = { data, time: Date.now()}; //save data in cache with current timestamp
        return res.status(200).json({success: true, cached: false, data});

    } catch (error) {
        console.error( "Error fetching DESCO info:", error.message);

        const apartmentId = req.params.apartmentId; //Get apartmentId from request
        if (cache[apartmentId]) { //If cache exists, return cached data with stale flag
            return res.status(200).json({success: true, cached: true, stale: true, data: cache[apartmentId].data});
        }
        return res.status(500).json({ success: false, message: "Failed to fetch DESCO info"});
    }
};


export const getApartmentRechargeHistory = async (req, res) => {
    try {
        const apartment = await Apartment.findById( req.params.apartmentId ); // Fetch apartment object using the apartmentId
        if (!apartment) {
            return res.status(404).json({success: false, message: "Apartment not found"});
        }
        if (!apartment.desco_account) {
            return res.status(200).json({success: false, message: "No DESCO account linked"});
        }

        const today = new Date();
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(today.getMonth() - 6);

        const formatDate = (date) => date.toISOString().split("T")[0]; // Format date to YYYY-MM-DD
        const history = await getRechargeHistory( apartment.desco_account, formatDate(sixMonthsAgo), formatDate(today));

        if (!history) {
            return res.status(502).json({success: false, message: "Failed to fetch recharge history from DESCO"});
        }
        return res.status(200).json({success: true, history});

    } catch (error) {
        console.error("Error fetching recharge history:", error.message);

        return res.status(500).json({success: false, message: "Failed to fetch recharge history"});
    }
};


export const getApartmentUsageHistory = async (req, res) => {
    try {
        const apartment = await Apartment.findById( req.params.apartmentId ); // Fetch apartment object using the apartmentId
        if (!apartment) {
            return res.status(404).json({success: false, message: "Apartment not found"});
        }
        if (!apartment.desco_account) {
            return res.status(200).json({success: false, message: "No DESCO account linked"});
        }

        const today = new Date();
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(today.getDate() - 30);

        const formatDate = (date) =>
            date.toISOString().split("T")[0]; // Format date to YYYY-MM-DD

        const usage = await getUsageHistory( apartment.desco_account, formatDate(thirtyDaysAgo), formatDate(today));

        if (!usage) {
            return res.status(502).json({success: false, message: "Failed to fetch usage history from DESCO"});
        }
        return res.status(200).json({success: true, usage});
    } catch (error) {
        console.error("Error fetching usage history:", error.message);
        return res.status(500).json({success: false, message: "Failed to fetch usage history"});
    }
};



export const linkDescoAccount = async (req, res) => {
    try {
        const { desco_account } = req.body; //Desco account from request body

        if (!desco_account) {
            return res.status(400).json({success: false, message: "desco_account is required"});
        }

        const apartment = await Apartment.findByIdAndUpdate( req.params.apartmentId, { desco_account }, { new: true } ); // Link apartment object with  Desco account
        if (!apartment) {
            return res.status(404).json({success: false, message: "Apartment not found"});
        }

        delete cache[req.params.apartmentId]; // CLear any previous cache for this apartnment
        return res.status(200).json({success: true, message: "DESCO account linked successfully", apartment});

    } catch (error) {
        console.error("Error linking DESCO account:", error.message);
        return res.status(500).json({success: false, message: "Failed to link DESCO account"});
    }
};
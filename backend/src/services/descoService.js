import axios from "axios";
import https from "https";
    
const BASE_URL = "https://prepaid.desco.org.bd/api";
const TYPE = "tkdes";

const httpsAgent = new https.Agent({
    rejectUnauthorized: false
});

const callDesco = async (endpoint, params = {}) => {
    const url = `${BASE_URL}/${TYPE}/customer/${endpoint}`;
    
    const response = await axios.get(url, {
        params,
        httpsAgent
    });

    if (response.data.code !== 200 || !response.data.data) {
        return null;
    }

    return response.data.data;
};


// GET /tkdes/customer/getBalance?accountNo=...
export const getBalance = (accountNo) => {
    return callDesco("getBalance", {
        accountNo,
    });
};


// GET /tkdes/customer/getCustomerInfo?accountNo=...
export const getCustomerInfo = (accountNo) => {
    return callDesco("getCustomerInfo", {
        accountNo,
    });
};


// GET /tkdes/customer/getCustomerDailyConsumption
// ?accountNo=...&dateFrom=...&dateTo=...
export const getUsageHistory = (
    accountNo,
    dateFrom,
    dateTo
) => {
    return callDesco("getCustomerDailyConsumption", {
        accountNo,
        dateFrom,
        dateTo,
    });
};


// GET /tkdes/customer/getRechargeHistory
// ?accountNo=...&dateFrom=...&dateTo=...
export const getRechargeHistory = (
    accountNo,
    dateFrom,
    dateTo
) => {
    return callDesco("getRechargeHistory", {
        accountNo,
        dateFrom,
        dateTo,
    });
};
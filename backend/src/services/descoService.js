import axios from "axios"; // for making HTTP requests from backend
import https from "https";
    
const httpsAgent = new https.Agent({rejectUnauthorized: false}); // for ignoring CA certificate errors

const callDesco = async (endpoint, params = {}) => {
    const url = `https://prepaid.desco.org.bd/api/tkdes/customer/${endpoint}`; // Desco API endpoint
    const response = await axios.get(url, {params,httpsAgent}); // Get request to Desco with parameters, ignoring CA certificate errors
    if (response.data.code !== 200 || !response.data.data) { // Checks response of response code and data
        return null;
    }
    return response.data.data;
};


export const getBalance = (accountNo) => {
    return callDesco("getBalance", {accountNo});
};

export const getCustomerInfo = (accountNo) => {
    return callDesco("getCustomerInfo", {accountNo});
};

export const getUsageHistory = (accountNo, dateFrom, dateTo) => {
    return callDesco("getCustomerDailyConsumption", {accountNo, dateFrom, dateTo});
};

export const getRechargeHistory = (accountNo, dateFrom, dateTo) => {
    return callDesco("getRechargeHistory", {accountNo, dateFrom, dateTo});
};
import axios from "axios";

class Middleware {
    bkash_auth = async (req, res, next) => {
        try {
            const { data } = await axios.post(
                process.env.bkash_grant_token_url,
                {
                    app_key: process.env.bkash_api_key,
                    app_secret: process.env.bkash_secret_key,
                },
                {
                    headers: {
                        "Content-Type": "application/json",
                        Accept: "application/json",
                        username: process.env.bkash_username,
                        password: process.env.bkash_password,
                    },
                }
            );

            // Store the token on this request
            req.bkash_token = data.id_token;

            next();

        } catch (error) {
            console.error("bKash authentication error:", error.response?.data || error.message);

            return res.status(401).json({
                success: false,
                message: "bKash authentication failed",
                error: error.response?.data || error.message
            });
        }
    };
}

export default new Middleware();
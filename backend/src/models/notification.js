import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
    {
        recipient: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            refPath: "recipientModel"
        },

        recipientModel: {
            type: String,
            required: true,
            enum: ["Tenant", "Landlord"]
        },

        type: {
            type: String,
            required: true,
            enum: [
                "rent_due",
                "rent_paid",
                "announcement",
                "complaint",
                "maintenance"
            ]
        },

        title: {
            type: String,
            required: true
        },

        message: {
            type: String,
            required: true
        },

        isRead: {
            type: Boolean,
            default: false
        },

        relatedId: {
            type: mongoose.Schema.Types.ObjectId,
            default: null
        },
        month: {
            type: String,
            default: null
        }
    },
    {
        timestamps: true
    }
);

export default mongoose.model("Notification", notificationSchema);
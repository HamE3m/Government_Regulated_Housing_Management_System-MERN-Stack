import mongoose from "mongoose";

const maintenanceSchema = new mongoose.Schema(
    {
        tenant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Tenant",
            required: true
        },

        landlord: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Landlord",
            required: true
        },

        building: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Building",
            required: true
        },

        apartment: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Apartment",
            required: true
        },

        issue: {
            type: String,
            required: true
        },

        description: {
            type: String,
            required: true
        }
    },
    {
        timestamps: true
    }
);


const Maintenance = mongoose.model(
    "Maintenance",
    maintenanceSchema
);


export default Maintenance;
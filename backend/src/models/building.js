import mongoose from 'mongoose';

const buildingSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true
        },

        address: {
            type: String,
            required: true
        },

        latitude: {
            type: Number,
            default: null
        },

        longitude: {
            type: Number,
            default: null
        },

        holdingNumber: {
            type: String,
            required: true
        },

        total_apartments: {
            type: Number,
            required: true
        },

        apartments: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Apartment'
        }],

        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Landlord',
            required: false
        },

        verificationStatus: {
            type: String,
            enum: ['pending', 'verified', 'rejected'],
            default: 'pending'
        },

        rating: {
            type: Number,
            min: 0,
            max: 5,
            default: 0
        },

        reviews: [{
            type: String
        }],

        legalDocument: {
            type: String,
            required: false
        },

        announcement: {
            type: String,
            required: false
        },

        // Add documentation for the building, such as ownership documents, permits, etc.
        // Add building images
    }
);

const Building = mongoose.model('Building', buildingSchema);

export default Building;
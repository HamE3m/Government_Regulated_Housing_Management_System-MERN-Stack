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
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Landlord',
            required: true
        },
        apartments: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Apartment'
        }],
        verificationStatus: {
            type: String,
            enum: ['pending', 'verified', 'rejected'],
            default: 'pending'
        },
        rating: {
            type: Number,
            min: 0,
            max: 5
        },
        reviews: [{
            type: String
        }],
        holdingNumber: {
            type: String,
            required: true
        },
        legalDocument: {
            type: String,
            required: true
        }
        // Add documentation for the building, such as ownership documents, permits, etc.
        // Add builiding images
    }
);

const Building = mongoose.model('Building', buildingSchema);

export default Building; 
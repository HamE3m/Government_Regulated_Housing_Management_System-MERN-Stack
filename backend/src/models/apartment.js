import mongoose from 'mongoose';

const apartmentSchema = new mongoose.Schema(
    {
        unit: {
            type: String,
            required: true
        },
        floor: {
            type: Number,
            required: true
        },
        building: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Building',
            required: true
        },
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Landlord',
            required: false
        },
        tenant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Tenant'
        },
        bedrooms: {
            type: Number,
            required: true
        },
        bathrooms: {
            type: Number,
            required: true
        },
        squareFeet: {
            type: Number,
            required: true
        },
        rent: {
            type: Number,
            required: true
        },
        isOccupied: {
            type: Boolean,
            default: false
        }
    },      
)

const Apartment = mongoose.model('Apartment', apartmentSchema);

export default Apartment; 
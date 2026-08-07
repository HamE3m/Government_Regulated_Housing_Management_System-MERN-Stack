import mongoose from 'mongoose';

const tenantSchema = new mongoose.Schema(
    {
        first_name: {
            type: String,
            required: true
        },
        last_name: {
            type: String,
            required: true
        },
        password: {
            type: String,
            required: true
        },
        email: {
            type: String,
            required: true,
            unique: true
        },
        phone: {
            type: String,
            required: true
        },
        building: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Building',
            required: false,
            default: null   
        },
        floor: {
            type: Number,
            required: false,
            default: null
        },
        apartment: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Apartment',
            required: false,
            default: null
        },
        profilePicture: {
            type: String,
            required: false,
            default: null
        },
        nid: {
            type: Number,
            required: true
        }
    }
);

const Tenant = mongoose.model('Tenant', tenantSchema);

export default Tenant;
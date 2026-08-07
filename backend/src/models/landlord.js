import mongoose from 'mongoose';

const landlordSchema = new mongoose.Schema(
    {
        first_name: {
            type: String,
            required: true
        },
        last_name: {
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
        buildings: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Building'
        }],
        profilePicture: {
            type: String,
            required: false
        },
        password: {
            type: String,
            required: true
        },
        nid: {
            type: String,
            required: true,
            unique: true
        }
    }
);

const Landlord = mongoose.model('Landlord', landlordSchema);

export default Landlord;